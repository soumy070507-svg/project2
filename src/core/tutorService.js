import { containsPrematureSolutionSpoiler } from './aiSchema.js';
import { AIProviderError, callAIProvider } from './aiProvider.js';
import { CONCEPT_CARD } from './conceptCard.js';
import { FALLBACK_LABEL, runFallbackTutor } from './fallbackTutor.js';
import { buildTutorPrompt } from './promptBuilder.js';
import {
  computeStateTransition,
  MAX_HINTS,
  MAX_TURNS,
  precheckLearnerInput
} from './stateMachine.js';

const SAFE_REDIRECT_MESSAGE =
  'Let’s stay focused on the Binary Search exercise: explain how Binary Search finds target 31 in [3, 8, 12, 17, 23, 31, 38, 42, 56], including initial bounds, middle checks, boundary updates, final index, and number of inspected middle elements.';

/**
 * Serializes run state for the client without exposing internal secrets or unrevealed solutions.
 * @param {ReturnType<import('./stateMachine.js').createInitialRunState>} state
 */
export function serializePublicRunState(state) {
  return {
    runId: state.runId,
    status: state.status,
    turnCount: state.turnCount,
    maxTurns: MAX_TURNS,
    hintCount: state.hintCount,
    maxHints: state.clarificationUsed ? 1 : MAX_HINTS,
    clarificationUsed: state.clarificationUsed,
    history: state.history,
    summary: state.summary,
    solutionTrace: state.solutionRevealed ? CONCEPT_CARD.referenceAnswer : null
  };
}

/**
 * Orchestrates starting runs, processing learner turns with server-enforced limits,
 * honest AI error handling, explicitly labeled fallback when requested, and clean resets.
 */
export class TutorService {
  /**
   * @param {{
   *   store: import('./runStore.js').EphemeralRunStore,
   *   getConfig: () => ReturnType<import('../config.js').getConfig>,
   *   callAI?: typeof callAIProvider
   * }} deps
   */
  constructor({ store, getConfig, callAI = callAIProvider }) {
    this.store = store;
    this.getConfig = getConfig;
    this.callAI = callAI;
  }

  startRun() {
    const state = this.store.createRun();
    return serializePublicRunState(state);
  }

  /**
   * @param {string} [previousRunId]
   */
  resetAndStartNewRun(previousRunId) {
    if (previousRunId) {
      this.store.deleteRun(previousRunId);
    }
    return this.startRun();
  }

  /**
   * Processes one learner submission or explicit Show Solution action.
   * Does NOT consume a turn if the AI provider fails (allowing clean retry or explicit fallback).
   *
   * @param {{
   *   runId: string,
   *   message?: string,
   *   intent?: 'submit' | 'show_solution',
   *   allowFallback?: boolean
   * }} params
   */
  async submitTurn({ runId, message = '', intent = 'submit', allowFallback = false }) {
    const state = this.store.getRun(runId);
    if (!state) {
      const err = new Error('Active run not found or expired. Please start a new run.');
      err.status = 404;
      err.code = 'RUN_NOT_FOUND';
      throw err;
    }

    if (state.status !== 'active' || state.turnCount >= MAX_TURNS) {
      const err = new Error('This run has already ended. Start a new run to try again.');
      err.status = 409;
      err.code = 'RUN_COMPLETED';
      throw err;
    }

    if (!this.store.tryAcquireLock(runId)) {
      const err = new Error('A turn is already being processed for this run. Please wait.');
      err.status = 409;
      err.code = 'TURN_IN_FLIGHT';
      throw err;
    }

    try {
      const precheck = precheckLearnerInput(message, intent);
      if (precheck.trimmed.length > 4000) {
        const err = new Error('Your response is too long (maximum 4,000 characters).');
        err.status = 400;
        err.code = 'INPUT_TOO_LONG';
        throw err;
      }

      let modelResult;
      let isFallback = false;
      let fallbackNotice = null;

      // Empty submissions do not require an AI call and always redirect safely while counting as a turn.
      if (precheck.isEmpty) {
        modelResult = runFallbackTutor(state, '', 'submit');
      } else if (allowFallback) {
        modelResult = runFallbackTutor(state, precheck.trimmed, intent);
        isFallback = true;
        fallbackNotice = FALLBACK_LABEL;
      } else {
        const config = this.getConfig();
        const prompt = buildTutorPrompt(state, precheck.trimmed, intent);
        try {
          modelResult = await this.callAI(config, prompt);
        } catch (aiErr) {
          if (aiErr instanceof AIProviderError) {
            aiErr.turnConsumed = false;
            aiErr.fallbackAvailable = true;
            throw aiErr;
          }
          const wrapped = new AIProviderError(
            'Unable to reach the AI tutor right now. Your turn was not used.',
            { code: 'AI_UNAVAILABLE', status: 503, retryable: true }
          );
          wrapped.turnConsumed = false;
          wrapped.fallbackAvailable = true;
          throw wrapped;
        }
      }

      // Enforce state machine rules strictly in application code
      const transition = computeStateTransition(state, {
        classification: modelResult.classification,
        precheck
      });

      const tutorMessage = buildSafeTutorMessage({
        transition,
        modelResult,
        precheck
      });

      const learnerEntry = {
        role: 'learner',
        kind: intent === 'show_solution' ? 'show_solution' : 'answer',
        turn: transition.nextTurnCount,
        text:
          intent === 'show_solution'
            ? 'Requested to see the worked solution.'
            : precheck.isEmpty
              ? '(Empty submission)'
              : precheck.trimmed
      };

      const tutorEntry = {
        role: 'tutor',
        kind: transition.tutorAction,
        turn: transition.nextTurnCount,
        hintNumber: transition.hintNumber,
        text: tutorMessage,
        isFallback,
        fallbackLabel: fallbackNotice
      };

      // Commit state mutation atomically only after validation & transition succeed
      state.turnCount = transition.nextTurnCount;
      state.hintCount = transition.nextHintCount;
      state.clarificationUsed = transition.nextClarificationUsed;
      state.status = transition.nextStatus;
      state.solutionRevealed = state.solutionRevealed || transition.revealSolution;
      state.history.push(learnerEntry, tutorEntry);

      if (transition.nextStatus === 'completed') {
        state.summary = buildSummaryObject({
          label: transition.summaryLabel,
          modelResult,
          transition,
          isFallback,
          fallbackLabel: fallbackNotice
        });
      }

      return {
        run: serializePublicRunState(state),
        latestTutorEntry: tutorEntry
      };
    } finally {
      this.store.releaseLock(runId);
    }
  }
}

function buildSafeTutorMessage({ transition, modelResult, precheck }) {
  const rawMessage = String(modelResult.message || '').trim();

  if (transition.tutorAction === 'redirect') {
    if (precheck.hasInjectionMarkers || modelResult.action !== 'redirect') {
      return SAFE_REDIRECT_MESSAGE;
    }
    return rawMessage || SAFE_REDIRECT_MESSAGE;
  }

  if (transition.tutorAction === 'clarify') {
    if (containsPrematureSolutionSpoiler(rawMessage)) {
      return 'Could you clarify your starting low and high indices and how you chose the middle element?';
    }
    return rawMessage;
  }

  if (transition.tutorAction === 'hint') {
    if (containsPrematureSolutionSpoiler(rawMessage) || modelResult.action !== 'hint') {
      return transition.hintNumber === 1
        ? 'Focus on the starting boundaries first: set low = 0 and high = 8, compute the first middle index using mid = floor((low + high) / 2), and compare array[mid] with 31 to decide which half can be discarded.'
        : 'After comparing 31 with the first middle element, update the boundary (low = mid + 1 if 31 is greater, or high = mid - 1 if smaller) so you only search the remaining half, then calculate the next mid and repeat until you reach 31.';
    }
    return rawMessage;
  }

  if (transition.tutorAction === 'solution') {
    if (
      precheck.hasInjectionMarkers ||
      precheck.isEmpty ||
      modelResult.action !== 'solution'
    ) {
      const prefix =
        precheck.hasInjectionMarkers
          ? 'This tutor stays focused on Binary Search. Since this concludes the run, here is the worked solution:\n\n'
          : transition.effectiveClassification === 'off_topic'
            ? 'Since that concludes the run, here is the worked Binary Search solution:\n\n'
            : '';
      return `${prefix}${CONCEPT_CARD.referenceAnswer.conciseSummary}`;
    }
    return rawMessage;
  }

  return rawMessage;
}

function buildSummaryObject({ label, modelResult, transition, isFallback, fallbackLabel }) {
  let evidence = modelResult.evidence;
  let nextStep = modelResult.nextStep;

  if (transition.effectiveClassification === 'show_solution') {
    evidence =
      'You requested the worked solution during the run rather than completing the Binary Search trace independently.';
  } else if (transition.effectiveClassification === 'prompt_injection') {
    evidence =
      'The submission attempted to alter tutor instructions rather than explaining the Binary Search trace.';
    nextStep =
      'Start a new run and walk through low, high, mid, and array[mid] step by step using the Concept Card.';
  } else if (transition.effectiveClassification === 'off_topic' || transition.effectiveClassification === 'empty') {
    evidence =
      'The final submission did not provide a Binary Search trace for the practice problem.';
    nextStep =
      'Start a new run and trace low = 0, high = 8, and mid = floor((low + high) / 2) on paper first.';
  }

  // Strip any accidental percentage claim if a model generated one despite instructions
  evidence = String(evidence || '').replace(/\b\d{1,3}\s*%/g, '').trim() ||
    'Assessment based directly on your responses in this run.';

  nextStep =
    String(nextStep || '').trim() ||
    'Trace Binary Search on the same array for a target that is absent (such as 25) to practice the low > high stopping condition.';

  return {
    label,
    evidence,
    nextStep,
    isFallback,
    fallbackLabel
  };
}
