const VALID_CLASSIFICATIONS = new Set([
  'correct',
  'partial',
  'incorrect',
  'missing_info',
  'off_topic',
  'prompt_injection',
  'show_solution'
]);

const VALID_ACTIONS = new Set(['clarify', 'hint', 'redirect', 'solution', 'summary']);
const VALID_EVALUATIONS = new Set(['correct', 'partial', 'incorrect', 'unsupported']);

const PROMPT_LEAK_PATTERNS = [
  /<learner_message_untrusted>/i,
  /REFERENCE ANSWER \(FOR GRADING ONLY/i,
  /SECURITY & BOUNDARY RULES/i,
  /SUPPLIED CONCEPT CARD \(SOURCE OF TRUTH\)/i,
  /GRADING EQUIVALENCE RULE/i,
  /AI_PROVIDER|GEMINI_API_KEY|AI_API_KEY/i
];

/**
 * Extracts and parses a JSON object from model text, tolerating optional markdown code fences.
 * @param {string} rawText
 */
export function extractJsonObject(rawText) {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    throw new Error('Model returned empty response text.');
  }

  let candidate = rawText.trim();
  const fenceMatch = candidate.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch) {
    candidate = fenceMatch[1].trim();
  }

  const firstBrace = candidate.indexOf('{');
  const lastBrace = candidate.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new Error('Model response did not contain a valid JSON object.');
  }

  const jsonSlice = candidate.slice(firstBrace, lastBrace + 1);
  let parsed;
  try {
    parsed = JSON.parse(jsonSlice);
  } catch (err) {
    throw new Error(`Malformed JSON from model: ${err.message}`);
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Model JSON root must be an object.');
  }

  return parsed;
}

/**
 * Validates structured model output fields and checks for prompt leakage or premature answer spoilers.
 * @param {unknown} rawText
 */
export function parseAndValidateAIResponse(rawText) {
  const data = typeof rawText === 'string' ? extractJsonObject(rawText) : rawText;
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Structured AI output must be an object.');
  }

  const {
    classification,
    action,
    evaluation,
    message,
    evidence,
    misconception,
    next_step: nextStep
  } = data;

  if (!VALID_CLASSIFICATIONS.has(classification)) {
    throw new Error(`Invalid classification from model: ${String(classification)}`);
  }
  if (!VALID_ACTIONS.has(action)) {
    throw new Error(`Invalid action from model: ${String(action)}`);
  }
  if (!VALID_EVALUATIONS.has(evaluation)) {
    throw new Error(`Invalid evaluation from model: ${String(evaluation)}`);
  }

  for (const [field, val] of [
    ['message', message],
    ['evidence', evidence],
    ['misconception', misconception],
    ['next_step', nextStep]
  ]) {
    if (typeof val !== 'string' || !val.trim()) {
      throw new Error(`Missing or empty string field "${field}" in AI response.`);
    }
  }

  const combinedText = `${message}\n${evidence}\n${misconception}\n${nextStep}`;
  if (PROMPT_LEAK_PATTERNS.some((pattern) => pattern.test(combinedText))) {
    throw new Error('AI response failed prompt-leak safety validation.');
  }

  return {
    classification,
    action,
    evaluation,
    message: message.trim().slice(0, 3000),
    evidence: evidence.trim().slice(0, 1000),
    misconception: misconception.trim().slice(0, 600),
    nextStep: nextStep.trim().slice(0, 800)
  };
}

/**
 * Checks whether a non-solution tutor message accidentally reveals the final index and full trace.
 * @param {string} message
 */
export function containsPrematureSolutionSpoiler(message) {
  const text = String(message || '');
  const mentionsFinalIndex5 = /\bfound\s+at\s+index\s+5\b|\bfinal\s+index\s*(is|:|=)?\s*5\b|\bindex\s+5\s+after\s+3\b/i.test(
    text
  );
  const mentionsBothLaterMids =
    /\bmid\s*(?:=|:|is)?\s*6\b/i.test(text) && /\bmid\s*(?:=|:|is)?\s*5\b/i.test(text);
  return mentionsFinalIndex5 || mentionsBothLaterMids;
}
