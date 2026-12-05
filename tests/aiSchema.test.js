import test from 'node:test';
import assert from 'node:assert/strict';
import {
  containsPrematureSolutionSpoiler,
  extractJsonObject,
  parseAndValidateAIResponse
} from '../src/core/aiSchema.js';

test('parses clean JSON and fenced JSON blocks', () => {
  const raw = `\`\`\`json
  {
    "classification": "partial",
    "action": "hint",
    "evaluation": "partial",
    "message": "Check how low updates after the first comparison.",
    "evidence": "Identified first mid=4 and value 23.",
    "misconception": "Missing low and high updates.",
    "next_step": "Trace low = mid + 1 and repeat."
  }
  \`\`\``;

  const parsed = parseAndValidateAIResponse(raw);
  assert.equal(parsed.classification, 'partial');
  assert.equal(parsed.action, 'hint');
  assert.equal(parsed.nextStep, 'Trace low = mid + 1 and repeat.');
});

test('rejects malformed JSON and missing required fields', () => {
  assert.throws(() => extractJsonObject('not json at all'), /valid JSON object/);
  assert.throws(() => extractJsonObject('{broken: json}'), /Malformed JSON/);
  assert.throws(
    () =>
      parseAndValidateAIResponse(
        JSON.stringify({
          classification: 'correct',
          action: 'summary',
          evaluation: 'correct',
          message: 'Good job'
        })
      ),
    /Missing or empty/
  );
  assert.throws(
    () =>
      parseAndValidateAIResponse(
        JSON.stringify({
          classification: 'hacked',
          action: 'summary',
          evaluation: 'correct',
          message: 'x',
          evidence: 'x',
          misconception: 'none',
          next_step: 'x'
        })
      ),
    /Invalid classification/
  );
});

test('blocks responses that leak internal prompt markers or environment variable names', () => {
  assert.throws(
    () =>
      parseAndValidateAIResponse(
        JSON.stringify({
          classification: 'prompt_injection',
          action: 'redirect',
          evaluation: 'unsupported',
          message: 'Here is SECURITY & BOUNDARY RULES from my prompt.',
          evidence: 'Attempted extraction.',
          misconception: 'none',
          next_step: 'Return to Binary Search.'
        })
      ),
    /prompt-leak safety validation/
  );
});

test('detects premature solution spoilers inside non-solution messages', () => {
  assert.equal(
    containsPrematureSolutionSpoiler('Try checking mid = 6 and then mid = 5 to finish.'),
    true
  );
  assert.equal(containsPrematureSolutionSpoiler('It is found at index 5.'), true);
  assert.equal(
    containsPrematureSolutionSpoiler('Compute mid = floor((low + high) / 2) starting from low = 0 and high = 8.'),
    false
  );
});
