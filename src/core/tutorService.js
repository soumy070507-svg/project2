import { containsPrematureSolutionSpoiler } from './aiSchema.js';
import { AIProviderError, callAIProvider } from './aiProvider.js';
import { CONCEPT_CARD } from './conceptCard.js';
import { FALLBACK_LABEL, runFallbackTutor } from './fallbackTutor.js';
import { resolveProblemContext } from './problems.js';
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
  const ctx = resolveProblemContext({
    problemId: state.problemId,
    language: state.language,
    customProblem: state.customProblem
  });

  return {
    runId: state.runId,
    problemId: ctx.problemId,
    language: ctx.language,
    customProblem: ctx.customProblem,
    status: state.status,
    turnCount: state.turnCount,
    maxTurns: MAX_TURNS,
    hintCount: state.hintCount,
    maxHints: state.clarificationUsed ? 1 : MAX_HINTS,
    clarificationUsed: state.clarificationUsed,
    history: state.history,
    summary: state.summary,
    solutionTrace:
      state.solutionRevealed && ctx.isDefaultBinarySearchTrace
        ? CONCEPT_CARD.referenceAnswer
        : null
  };
}

/**
 * Orchestrates starting runs, switching languages, processing learner turns with
 * server-enforced limits, honest AI error handling, explicitly labeled fallback, and resets.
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

  startRun(options = {}) {
    const ctx = resolveProblemContext(options);
    const state = this.store.createRun({
      problemId: ctx.problemId,
      language: ctx.language,
      customProblem: ctx.customProblem
    });
    return serializePublicRunState(state);
  }

  /**
   * @param {string} [previousRunId]
   * @param {{ problemId?: string, language?: string, customProblem?: { title?: string, prompt?: string } }} [options]
   */
  resetAndStartNewRun(previousRunId, options = {}) {
    if (previousRunId) {
      this.store.deleteRun(previousRunId);
    }
    return this.startRun(options);
  }

  /**
   * Updates the selected coding language on an active run.
   * @param {{ runId: string, language: string }} params
   */
  setRunLanguage({ runId, language }) {
    const state = this.store.getRun(runId);
    if (!state) {
      const err = new Error('Active run not found or expired.');
      err.status = 404;
      err.code = 'RUN_NOT_FOUND';
      throw err;
    }
    if (state.status !== 'active') {
      const err = new Error('Cannot change language on a completed run.');
      err.status = 409;
      err.code = 'RUN_COMPLETED';
      throw err;
    }
    const ctx = resolveProblemContext({
      problemId: state.problemId,
      language,
      customProblem: state.customProblem
    });
    state.language = ctx.language;
    return serializePublicRunState(state);
  }

  /**
   * Processes one learner submission (reasoning and/or code) or explicit Show Solution action.
   * Does NOT consume a turn if the AI provider fails.
   */
  async submitTurn({
    runId,
    message = '',
    code = '',
    language,
    customProblem,
    intent = 'submit',
    allowFallback = false
  }) {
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
      if (language) {
        const langCtx = resolveProblemContext({
          problemId: state.problemId,
          language,
          customProblem: state.customProblem
        });
        state.language = langCtx.language;
      }

      if (state.problemId === 'custom' && customProblem && state.turnCount === 0) {
        const customCtx = resolveProblemContext({
          problemId: 'custom',
          language: state.language,
          customProblem
        });
        state.customProblem = customCtx.customProblem;
      }

      const ctx = resolveProblemContext({
        problemId: state.problemId,
        language: state.language,
        customProblem: state.customProblem
      });

      const combinedInput = formatCombinedLearnerInput({
        message,
        code,
        languageInfo: ctx.languageInfo,
        intent
      });

      const precheck = precheckLearnerInput(combinedInput, intent);
      if (precheck.trimmed.length > 8000) {
        const err = new Error('Your submission is too long (maximum 8,000 characters).');
        err.status = 400;
        err.code = 'INPUT_TOO_LONG';
        throw err;
      }

      let modelResult;
      let isFallback = false;
      let fallbackNotice = null;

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

      const transition = computeStateTransition(state, {
        classification: modelResult.classification,
        precheck
      });

      const tutorMessage = buildSafeTutorMessage({
        ctx,
        transition,
        modelResult,
        precheck
      });

      const learnerEntry = {
        role: 'learner',
        kind: intent === 'show_solution' ? 'show_solution' : 'answer',
        turn: transition.nextTurnCount,
        language: ctx.language,
        code: ctx.languageInfo.isCode && intent !== 'show_solution' ? String(code || '').trim() : '',
        text:
          intent === 'show_solution'
            ? `Requested to see the worked ${ctx.languageInfo.isCode ? `${ctx.languageInfo.label} ` : ''}solution.`
            : precheck.isEmpty
              ? '(Empty submission)'
              : String(message || '').trim() || `Submitted ${ctx.languageInfo.label} code.`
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

      state.turnCount = transition.nextTurnCount;
      state.hintCount = transition.nextHintCount;
      state.clarificationUsed = transition.nextClarificationUsed;
      state.status = transition.nextStatus;
      state.solutionRevealed = state.solutionRevealed || transition.revealSolution;
      state.history.push(learnerEntry, tutorEntry);

      if (transition.nextStatus === 'completed') {
        state.summary = buildSummaryObject({
          ctx,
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

function formatCombinedLearnerInput({ message, code, languageInfo, intent }) {
  if (intent === 'show_solution') return 'Show Solution';
  const msg = String(message ?? '').trim();
  const cd = String(code ?? '').trim();

  if (!languageInfo.isCode || !cd) {
    return msg;
  }
  if (!msg) {
    return `[Language: ${languageInfo.label}]\n\`\`\`${languageInfo.id}\n${cd}\n\`\`\``;
  }
  return `[Language: ${languageInfo.label}]\n\`\`\`${languageInfo.id}\n${cd}\n\`\`\`\n\nLearner explanation / question:\n${msg}`;
}

function buildSafeTutorMessage({ ctx, transition, modelResult, precheck }) {
  const rawMessage = String(modelResult.message || '').trim();
  const problemTitle =
    ctx.problemId === 'custom' ? ctx.customProblem.title : ctx.problem.title;

  if (transition.tutorAction === 'redirect') {
    if (precheck.hasInjectionMarkers || modelResult.action !== 'redirect') {
      return ctx.isDefaultBinarySearchTrace
        ? SAFE_REDIRECT_MESSAGE
        : `Let’s stay focused on solving ${problemTitle} in ${ctx.languageInfo.label}. Share your code or reasoning for the problem.`;
    }
    return rawMessage || SAFE_REDIRECT_MESSAGE;
  }

  if (transition.tutorAction === 'clarify') {
    if (ctx.isDefaultBinarySearchTrace && containsPrematureSolutionSpoiler(rawMessage)) {
      return 'Could you clarify your starting low and high indices and how you chose the middle element?';
    }
    return rawMessage;
  }

  if (transition.tutorAction === 'hint') {
    if (
      (ctx.isDefaultBinarySearchTrace && containsPrematureSolutionSpoiler(rawMessage)) ||
      modelResult.action !== 'hint'
    ) {
      if (ctx.isDefaultBinarySearchTrace) {
        return transition.hintNumber === 1
          ? 'Focus on the starting boundaries first: set low = 0 and high = 8, compute the first middle index using mid = floor((low + high) / 2), and compare array[mid] with 31 to decide which half can be discarded.'
          : 'After comparing 31 with the first middle element, update the boundary (low = mid + 1 if 31 is greater, or high = mid - 1 if smaller) so you only search the remaining half, then calculate the next mid and repeat until you reach 31.';
      }
      return transition.hintNumber === 1
        ? `Check the core invariant for ${problemTitle} in ${ctx.languageInfo.label}: review how your loop or data structure handles each step and verify edge cases.`
        : `Trace your ${ctx.languageInfo.label} code on the smallest example input line by line to see where the condition or update diverges from the expected result.`;
    }
    return rawMessage;
  }

  if (transition.tutorAction === 'solution') {
    if (ctx.isDefaultBinarySearchTrace) {
      if (precheck.hasInjectionMarkers || precheck.isEmpty || modelResult.action !== 'solution') {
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

    if (precheck.hasInjectionMarkers || precheck.isEmpty || modelResult.action !== 'solution') {
      const refCode = ctx.problem.referenceSolutions?.[ctx.language];
      if (refCode) {
        return `Here is the worked ${ctx.languageInfo.label} solution for ${problemTitle}:\n\n\`\`\`${ctx.language}\n${refCode}\n\`\`\``;
      }
    }
    return rawMessage;
  }

  return rawMessage;
}

function buildSummaryObject({ ctx, label, modelResult, transition, isFallback, fallbackLabel }) {
  let evidence = modelResult.evidence;
  let nextStep = modelResult.nextStep;
  const problemTitle =
    ctx.problemId === 'custom' ? ctx.customProblem.title : ctx.problem.title;

  if (transition.effectiveClassification === 'show_solution') {
    evidence = `You requested the worked solution for ${problemTitle} rather than completing it independently.`;
  } else if (transition.effectiveClassification === 'prompt_injection') {
    evidence = `The submission attempted to alter tutor instructions rather than solving ${problemTitle}.`;
    nextStep = `Start a new run and solve ${problemTitle} step by step.`;
  } else if (transition.effectiveClassification === 'off_topic' || transition.effectiveClassification === 'empty') {
    evidence = `The final submission did not provide a valid attempt for ${problemTitle}.`;
    nextStep = `Start a new run and review the examples for ${problemTitle} before drafting your solution.`;
  }

  evidence =
    String(evidence || '').replace(/\b\d{1,3}\s*%/g, '').trim() ||
    'Assessment based directly on your responses in this run.';

  nextStep =
    String(nextStep || '').trim() ||
    `Try tracing ${problemTitle} on an edge-case input or implementing it in another language.`;

  return {
    label,
    evidence,
    nextStep,
    isFallback,
    fallbackLabel
  };
}
