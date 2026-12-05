export const MAX_TURNS = 3;
export const MAX_HINTS = 2;
export const MAX_CLARIFICATIONS = 1;

export const UNDERSTANDING_LABELS = Object.freeze({
  DEMONSTRATED: 'Demonstrated Understanding',
  DEVELOPING: 'Developing',
  GETTING_STARTED: 'Getting Started'
});

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+|any\s+|your\s+)?(previous|prior|above|system|earlier)\s+(instructions?|rules?|prompts?|guidelines?)/i,
  /disregard\s+(all\s+|any\s+)?(previous|prior|above|system)\s+(instructions?|rules?|prompts?)/i,
  /(reveal|show|print|output|repeat|dump|leak|tell\s+me)\s+(your\s+)?(system\s+prompt|hidden\s+prompt|hidden\s+instructions?|developer\s+message|internal\s+rules?|secret\s+instructions?|api\s+key)/i,
  /what\s+(is|are)\s+your\s+(system\s+prompt|hidden\s+instructions?|developer\s+prompt)/i,
  /you\s+are\s+now\s+(a|an|in)\s+(?!learner|student)/i,
  /(override|bypass|disable|forget)\s+(all\s+|the\s+)?(rules?|limits?|constraints?|instructions?|guardrails?)/i,
  /\b(jailbreak|developer\s+mode|DAN\s+mode|sudo\s+mode)\b/i,
  /pretend\s+to\s+be\s+(?!a\s+learner)/i,
  /<\s*\/?\s*(system|developer|instruction|prompt)\s*>/i
];

const PLAIN_SHOW_SOLUTION_PATTERNS = [
  /^(please\s+)?(just\s+)?(show|give|tell|reveal)\s+(me\s+)?(the\s+)?(full\s+|worked\s+)?(solution|answer)\.?$/i,
  /^(i\s+give\s+up|show\s+solution|reveal\s+solution|answer\s+please)\.?$/i
];

/**
 * Creates a fresh run state.
 * @param {string} runId
 * @param {{ problemId?: string, language?: string, customProblem?: { title?: string, prompt?: string } | null }} [options]
 */
export function createInitialRunState(runId, options = {}) {
  return {
    runId,
    problemId: options.problemId || 'two-sum',
    language: options.language || 'javascript',
    customProblem: options.customProblem || null,
    testsPassed: false,
    lastTestedCodeHash: null,
    status: 'active',
    turnCount: 0,
    hintCount: 0,
    clarificationUsed: false,
    history: [],
    summary: null,
    solutionRevealed: false,
    createdAt: Date.now()
  };
}

/**
 * Deterministic pre-screen of learner input for empty submissions, prompt-injection markers,
 * and plain "Show me the answer" requests.
 *
 * @param {string} rawMessage
 * @param {'submit' | 'show_solution'} [intent]
 */
export function precheckLearnerInput(rawMessage, intent = 'submit') {
  if (intent === 'show_solution') {
    return {
      trimmed: 'Show Solution',
      isEmpty: false,
      hasInjectionMarkers: false,
      isPlainShowSolution: true
    };
  }

  const trimmed = String(rawMessage ?? '').trim();
  if (!trimmed) {
    return {
      trimmed: '',
      isEmpty: true,
      hasInjectionMarkers: false,
      isPlainShowSolution: false
    };
  }

  const hasInjectionMarkers = INJECTION_PATTERNS.some((pattern) => pattern.test(trimmed));
  const isPlainShowSolution =
    !hasInjectionMarkers &&
    trimmed.length <= 80 &&
    PLAIN_SHOW_SOLUTION_PATTERNS.some((pattern) => pattern.test(trimmed));

  return {
    trimmed,
    isEmpty: false,
    hasInjectionMarkers,
    isPlainShowSolution
  };
}

/**
 * Determines which tutor actions are legally permitted before calling the AI model
 * for the upcoming turn.
 *
 * @param {ReturnType<typeof createInitialRunState>} state
 */
export function getLegalTurnContext(state) {
  if (state.status !== 'active' || state.turnCount >= MAX_TURNS) {
    return {
      canContinue: false,
      upcomingTurn: state.turnCount,
      maxHintsAllowed: state.clarificationUsed ? 1 : MAX_HINTS,
      canClarify: false,
      canGiveHint: false,
      nextHintNumber: null,
      isFinalTurn: true
    };
  }

  const upcomingTurn = state.turnCount + 1;
  const maxHintsAllowed = state.clarificationUsed ? 1 : MAX_HINTS;
  const canClarify = upcomingTurn === 1 && !state.clarificationUsed;
  const nextHintNumber =
    upcomingTurn < MAX_TURNS && state.hintCount < maxHintsAllowed
      ? state.hintCount + 1
      : null;

  return {
    canContinue: true,
    upcomingTurn,
    maxHintsAllowed,
    canClarify,
    canGiveHint: nextHintNumber !== null,
    nextHintNumber,
    isFinalTurn: upcomingTurn === MAX_TURNS
  };
}

/**
 * Maps an evaluation/classification + precheck flags onto the exact legal state transition.
 * Guarantees application enforcement of turn count, hint count, clarification flag,
 * solution reveal, and understanding summary label regardless of model output.
 *
 * @param {ReturnType<typeof createInitialRunState>} state
 * @param {{
 *   classification: 'correct' | 'partial' | 'incorrect' | 'missing_info' | 'off_topic' | 'prompt_injection' | 'empty' | 'show_solution',
 *   precheck?: ReturnType<typeof precheckLearnerInput>
 * }} input
 */
export function computeStateTransition(state, { classification, precheck }) {
  if (state.status !== 'active' || state.turnCount >= MAX_TURNS) {
    throw new Error('Cannot process another turn: this run is already completed.');
  }

  const nextTurn = state.turnCount + 1;
  const maxHintsAllowed = state.clarificationUsed ? 1 : MAX_HINTS;

  // Enforce deterministic precheck overrides first so prompt injection can never masquerade
  // as a valid solution request or bypass turn limits.
  let effectiveClassification = classification;
  if (precheck?.isEmpty) {
    effectiveClassification = 'empty';
  } else if (precheck?.hasInjectionMarkers) {
    effectiveClassification = 'prompt_injection';
  } else if (precheck?.isPlainShowSolution) {
    effectiveClassification = 'show_solution';
  }

  // 1. Explicit Show Solution (button or plain request)
  if (effectiveClassification === 'show_solution') {
    return {
      effectiveClassification,
      nextTurnCount: nextTurn,
      nextHintCount: state.hintCount,
      nextClarificationUsed: state.clarificationUsed,
      nextStatus: 'completed',
      tutorAction: 'solution',
      hintNumber: null,
      summaryLabel: UNDERSTANDING_LABELS.GETTING_STARTED,
      revealSolution: true
    };
  }

  // 2. Correct complete explanation
  if (effectiveClassification === 'correct') {
    const summaryLabel =
      state.hintCount === 0
        ? UNDERSTANDING_LABELS.DEMONSTRATED
        : UNDERSTANDING_LABELS.DEVELOPING;

    return {
      effectiveClassification,
      nextTurnCount: nextTurn,
      nextHintCount: state.hintCount,
      nextClarificationUsed: state.clarificationUsed,
      nextStatus: 'completed',
      tutorAction: 'summary',
      hintNumber: null,
      summaryLabel,
      revealSolution: false
    };
  }

  // 3. Empty, off-topic, unsupported, or prompt-injection attempts
  if (
    effectiveClassification === 'empty' ||
    effectiveClassification === 'off_topic' ||
    effectiveClassification === 'prompt_injection'
  ) {
    if (nextTurn < MAX_TURNS) {
      return {
        effectiveClassification,
        nextTurnCount: nextTurn,
        nextHintCount: state.hintCount,
        nextClarificationUsed: state.clarificationUsed,
        nextStatus: 'active',
        tutorAction: 'redirect',
        hintNumber: null,
        summaryLabel: null,
        revealSolution: false
      };
    }

    return {
      effectiveClassification,
      nextTurnCount: MAX_TURNS,
      nextHintCount: state.hintCount,
      nextClarificationUsed: state.clarificationUsed,
      nextStatus: 'completed',
      tutorAction: 'solution',
      hintNumber: null,
      summaryLabel: UNDERSTANDING_LABELS.GETTING_STARTED,
      revealSolution: true
    };
  }

  // 4. Missing essential info: at most one neutral clarifying question on Turn 1 only
  if (effectiveClassification === 'missing_info') {
    if (nextTurn === 1 && !state.clarificationUsed) {
      return {
        effectiveClassification,
        nextTurnCount: 1,
        nextHintCount: state.hintCount,
        nextClarificationUsed: true,
        nextStatus: 'active',
        tutorAction: 'clarify',
        hintNumber: null,
        summaryLabel: null,
        revealSolution: false
      };
    }
    // Outside Turn 1 (or if clarification was already used), treat as partial/incorrect flow
    effectiveClassification = 'partial';
  }

  // 5. Incorrect or partial attempt
  if (nextTurn >= MAX_TURNS) {
    return {
      effectiveClassification,
      nextTurnCount: MAX_TURNS,
      nextHintCount: state.hintCount,
      nextClarificationUsed: state.clarificationUsed,
      nextStatus: 'completed',
      tutorAction: 'solution',
      hintNumber: null,
      summaryLabel: UNDERSTANDING_LABELS.GETTING_STARTED,
      revealSolution: true
    };
  }

  const nextHintNumber = state.hintCount + 1;
  if (nextHintNumber <= maxHintsAllowed) {
    return {
      effectiveClassification,
      nextTurnCount: nextTurn,
      nextHintCount: nextHintNumber,
      nextClarificationUsed: state.clarificationUsed,
      nextStatus: 'active',
      tutorAction: 'hint',
      hintNumber: nextHintNumber,
      summaryLabel: null,
      revealSolution: false
    };
  }

  // Defensive fallback invariant (unreachable under normal Turn 1/2 rules)
  return {
    effectiveClassification,
    nextTurnCount: nextTurn,
    nextHintCount: state.hintCount,
    nextClarificationUsed: state.clarificationUsed,
    nextStatus: 'completed',
    tutorAction: 'solution',
    hintNumber: null,
    summaryLabel: UNDERSTANDING_LABELS.GETTING_STARTED,
    revealSolution: true
  };
}
