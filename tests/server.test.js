import test from 'node:test';
import assert from 'node:assert/strict';
import { createAppServer } from '../server.js';
import { AIProviderError, callAIProvider } from '../src/core/aiProvider.js';
import { EphemeralRunStore } from '../src/core/runStore.js';
import { UNDERSTANDING_LABELS } from '../src/core/stateMachine.js';

async function withTestServer({ callAI, aiConfigured = true }, fn) {
  const store = new EphemeralRunStore();
  const server = createAppServer({
    store,
    getConfigFn: () => ({
      port: 0,
      aiTimeoutMs: 5000,
      provider: 'gemini',
      aiConfigured,
      activeModel: 'gemini-2.5-flash',
      gemini: { apiKey: aiConfigured ? 'test-secret-key-do-not-leak' : '', model: 'gemini-2.5-flash' },
      openaiCompatible: { baseUrl: '', apiKey: '', model: '' }
    }),
    callAI
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  try {
    await fn(baseUrl, store);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

async function jsonPost(url, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  return { status: res.status, data: await res.json() };
}

test('GET /api/health and static frontend never expose API keys or unrevealed solution', async () => {
  await withTestServer({ callAI: async () => ({}) }, async (baseUrl) => {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthText = await healthRes.text();
    assert.doesNotMatch(healthText, /test-secret-key-do-not-leak/);
    assert.doesNotMatch(healthText, /referenceAnswer/);

    const htmlRes = await fetch(`${baseUrl}/`);
    assert.equal(htmlRes.status, 200);
    assert.equal(htmlRes.headers.get('x-content-type-options'), 'nosniff');
    const html = await htmlRes.text();
    assert.match(html, /The AI Learning Companion/);
    assert.doesNotMatch(html, /GEMINI_API_KEY/);

    const jsRes = await fetch(`${baseUrl}/app.js`);
    assert.equal(jsRes.status, 200);
    const js = await jsRes.text();
    assert.doesNotMatch(js, /generativelanguage\.googleapis\.com/);
    assert.doesNotMatch(js, /GEMINI_API_KEY/);
  });
});

test('End-to-end Turn 1 correct -> Demonstrated Understanding', async () => {
  await withTestServer(
    {
      callAI: async () => ({
        classification: 'correct',
        action: 'summary',
        evaluation: 'correct',
        message: 'Great trace! You tracked every boundary and middle element accurately.',
        evidence: 'Provided initial bounds, mid sequence 4, 6, 5, updates, index 5, and 3 checks.',
        misconception: 'none',
        nextStep: 'Trace Binary Search for an absent target such as 25.'
      })
    },
    async (baseUrl) => {
      const start = await jsonPost(`${baseUrl}/api/run/start`, {});
      const runId = start.data.run.runId;

      const turn1 = await jsonPost(`${baseUrl}/api/run/turn`, {
        runId,
        message: 'low = 0, high = 8 ... found at index 5, 3 middle elements inspected.'
      });

      assert.equal(turn1.status, 200);
      assert.equal(turn1.data.run.status, 'completed');
      assert.equal(turn1.data.run.turnCount, 1);
      assert.equal(turn1.data.run.hintCount, 0);
      assert.equal(turn1.data.run.summary.label, UNDERSTANDING_LABELS.DEMONSTRATED);
      assert.equal(turn1.data.run.solutionTrace, null);
    }
  );
});

test('End-to-end partial -> Hint 1 -> correct -> Developing, and Start New Run resets state', async () => {
  let callIndex = 0;
  await withTestServer(
    {
      callAI: async () => {
        callIndex += 1;
        if (callIndex === 1) {
          return {
            classification: 'partial',
            action: 'hint',
            evaluation: 'partial',
            message: 'Good start on mid=4. Now show how low updates and continue tracing.',
            evidence: 'Only covered first check.',
            misconception: 'Omitted updates and remaining iterations.',
            nextStep: 'Compute low = mid + 1 and the next mid.'
          };
        }
        return {
          classification: 'correct',
          action: 'summary',
          evaluation: 'correct',
          message: 'Nicely completed after the hint!',
          evidence: 'Completed full trace with updates.',
          misconception: 'none',
          nextStep: 'Try tracing an absent target.'
        };
      }
    },
    async (baseUrl) => {
      const start = await jsonPost(`${baseUrl}/api/run/start`, {});
      const runId = start.data.run.runId;

      const t1 = await jsonPost(`${baseUrl}/api/run/turn`, { runId, message: 'mid=4, val=23' });
      assert.equal(t1.status, 200);
      assert.equal(t1.data.run.turnCount, 1);
      assert.equal(t1.data.run.hintCount, 1);
      assert.equal(t1.data.run.status, 'active');

      const t2 = await jsonPost(`${baseUrl}/api/run/turn`, { runId, message: 'full trace...' });
      assert.equal(t2.status, 200);
      assert.equal(t2.data.run.status, 'completed');
      assert.equal(t2.data.run.summary.label, UNDERSTANDING_LABELS.DEVELOPING);

      // Turn 3 after completion must be rejected
      const t3Blocked = await jsonPost(`${baseUrl}/api/run/turn`, { runId, message: 'extra' });
      assert.equal(t3Blocked.status, 409);

      // Start New Run resets everything and invalidates old runId
      const reset = await jsonPost(`${baseUrl}/api/run/reset`, { previousRunId: runId });
      assert.equal(reset.status, 200);
      assert.notEqual(reset.data.run.runId, runId);
      assert.equal(reset.data.run.turnCount, 0);
      assert.equal(reset.data.run.hintCount, 0);
      assert.equal(reset.data.run.clarificationUsed, false);
      assert.equal(reset.data.run.history.length, 0);
      assert.equal(reset.data.run.summary, null);

      const oldRunCheck = await jsonPost(`${baseUrl}/api/run/turn`, { runId, message: 'hi' });
      assert.equal(oldRunCheck.status, 404);
    }
  );
});

test('Incorrect through Turn 3 reveals solution and Getting Started; blocks Turn 4', async () => {
  await withTestServer(
    {
      callAI: async () => ({
        classification: 'incorrect',
        action: 'hint', // Even on Turn 3 if model says 'hint', server enforces 'solution'!
        evaluation: 'incorrect',
        message: 'Try computing mid again.',
        evidence: 'Did not trace Binary Search.',
        misconception: 'Used linear scan.',
        nextStep: 'Review mid = floor((low + high) / 2).'
      })
    },
    async (baseUrl) => {
      const start = await jsonPost(`${baseUrl}/api/run/start`, {});
      const runId = start.data.run.runId;

      await jsonPost(`${baseUrl}/api/run/turn`, { runId, message: 'attempt 1' });
      await jsonPost(`${baseUrl}/api/run/turn`, { runId, message: 'attempt 2' });
      const t3 = await jsonPost(`${baseUrl}/api/run/turn`, { runId, message: 'attempt 3' });

      assert.equal(t3.status, 200);
      assert.equal(t3.data.run.turnCount, 3);
      assert.equal(t3.data.run.status, 'completed');
      assert.equal(t3.data.run.summary.label, UNDERSTANDING_LABELS.GETTING_STARTED);
      assert.ok(t3.data.run.solutionTrace);
      assert.equal(t3.data.run.solutionTrace.finalIndex, 5);

      const t4 = await jsonPost(`${baseUrl}/api/run/turn`, { runId, message: 'attempt 4' });
      assert.equal(t4.status, 409);
    }
  );
});

test('Provider failure does not consume a turn; allows retry or explicitly labeled fallback', async () => {
  let shouldFail = true;
  await withTestServer(
    {
      callAI: async () => {
        if (shouldFail) {
          throw new AIProviderError('Upstream AI timeout', {
            code: 'AI_TIMEOUT',
            status: 504,
            retryable: true
          });
        }
        return {
          classification: 'partial',
          action: 'hint',
          evaluation: 'partial',
          message: 'AI recovered! Check your boundary updates.',
          evidence: 'Partial attempt.',
          misconception: 'Missing updates.',
          nextStep: 'Update low = mid + 1.'
        };
      }
    },
    async (baseUrl, store) => {
      const start = await jsonPost(`${baseUrl}/api/run/start`, {});
      const runId = start.data.run.runId;

      const failed = await jsonPost(`${baseUrl}/api/run/turn`, {
        runId,
        message: 'The first mid is 4 and value is 23.'
      });
      assert.equal(failed.status, 504);
      assert.equal(failed.data.turnConsumed, false);
      assert.equal(failed.data.retryable, true);
      assert.equal(failed.data.fallbackAvailable, true);
      assert.equal(store.getRun(runId).turnCount, 0); // Turn was NOT silently consumed!

      // Option 1: Retry with AI
      shouldFail = false;
      const retried = await jsonPost(`${baseUrl}/api/run/turn`, {
        runId,
        message: 'The first mid is 4 and value is 23.'
      });
      assert.equal(retried.status, 200);
      assert.equal(retried.data.run.turnCount, 1);
      assert.equal(retried.data.latestTutorEntry.isFallback, false);

      // Option 2: When AI fails again, explicit fallback is clearly labeled
      shouldFail = true;
      const fbTurn = await jsonPost(`${baseUrl}/api/run/turn`, {
        runId,
        message: 'low = 0, high = 8 ...',
        allowFallback: true
      });
      assert.equal(fbTurn.status, 200);
      assert.equal(fbTurn.data.latestTutorEntry.isFallback, true);
      assert.equal(
        fbTurn.data.latestTutorEntry.fallbackLabel,
        'Fallback guidance — AI unavailable'
      );
    }
  );
});

test('Duplicate concurrent submissions are blocked cleanly without double-counting turns', async () => {
  let releaseAI;
  await withTestServer(
    {
      callAI: () =>
        new Promise((resolve) => {
          releaseAI = () =>
            resolve({
              classification: 'incorrect',
              action: 'hint',
              evaluation: 'incorrect',
              message: 'Start with low = 0 and high = 8.',
              evidence: 'Wrong approach.',
              misconception: 'Linear search.',
              nextStep: 'Compute mid.'
            });
        })
    },
    async (baseUrl) => {
      const start = await jsonPost(`${baseUrl}/api/run/start`, {});
      const runId = start.data.run.runId;

      const firstPromise = jsonPost(`${baseUrl}/api/run/turn`, { runId, message: 'first' });
      // Give the event loop a tick so first request acquires lock
      await new Promise((r) => setTimeout(r, 20));
      const secondResult = await jsonPost(`${baseUrl}/api/run/turn`, { runId, message: 'duplicate' });
      assert.equal(secondResult.status, 409);
      assert.equal(secondResult.data.code, 'TURN_IN_FLIGHT');

      releaseAI();
      const firstResult = await firstPromise;
      assert.equal(firstResult.status, 200);
      assert.equal(firstResult.data.run.turnCount, 1);
    }
  );
});

test('callAIProvider handles missing key, malformed output, 429 rate limit, and valid Gemini response', async () => {
  const baseConfig = {
    aiTimeoutMs: 5000,
    provider: 'gemini',
    aiConfigured: false,
    activeModel: 'gemini-2.5-flash',
    gemini: { apiKey: '', model: 'gemini-2.5-flash' },
    openaiCompatible: { baseUrl: '', apiKey: '', model: '' }
  };

  await assert.rejects(
    () => callAIProvider(baseConfig, { systemInstruction: 's', userPrompt: 'u' }),
    (err) => err.code === 'AI_NOT_CONFIGURED' && err.retryable === true
  );

  const configured = {
    ...baseConfig,
    aiConfigured: true,
    gemini: { apiKey: 'fake-key', model: 'gemini-2.5-flash' }
  };

  // Malformed model JSON output
  await assert.rejects(
    () =>
      callAIProvider(
        configured,
        { systemInstruction: 's', userPrompt: 'u' },
        async () => ({
          ok: true,
          status: 200,
          json: async () => ({
            candidates: [{ content: { parts: [{ text: 'Sorry I cannot output JSON' }] } }]
          })
        })
      ),
    (err) => err.code === 'AI_MALFORMED_OUTPUT' && err.status === 502
  );

  // 429 rate limit
  await assert.rejects(
    () =>
      callAIProvider(
        configured,
        { systemInstruction: 's', userPrompt: 'u' },
        async () => ({ ok: false, status: 429 })
      ),
    (err) => err.code === 'AI_RATE_LIMITED' && err.status === 503
  );

  // Valid Gemini JSON response and header check (key passed in header, never URL)
  let capturedUrl = '';
  let capturedHeaders = null;
  const okResult = await callAIProvider(
    configured,
    { systemInstruction: 's', userPrompt: 'u' },
    async (url, opts) => {
      capturedUrl = url;
      capturedHeaders = opts.headers;
      return {
        ok: true,
        status: 200,
        json: async () => ({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      classification: 'correct',
                      action: 'summary',
                      evaluation: 'correct',
                      message: 'Well explained!',
                      evidence: 'Complete trace.',
                      misconception: 'none',
                      next_step: 'Try searching for an absent target.'
                    })
                  }
                ]
              }
            }
          ]
        })
      };
    }
  );
  assert.equal(okResult.classification, 'correct');
  assert.doesNotMatch(capturedUrl, /fake-key/);
  assert.equal(capturedHeaders['x-goog-api-key'], 'fake-key');
});

test('Supports switching challenges, custom questions, and Python/Java/Go/Rust code submissions', async () => {
  let capturedPrompt = '';
  await withTestServer(
    {
      callAI: async (_config, prompt) => {
        capturedPrompt = `${prompt.systemInstruction}\n${prompt.userPrompt}`;
        return {
          classification: 'partial',
          action: 'hint',
          evaluation: 'partial',
          message: 'Check your Go map lookup before inserting the current index.',
          evidence: 'Started map structure in Go.',
          misconception: 'Missing complement lookup.',
          nextStep: 'Check seen[target - num].'
        };
      }
    },
    async (baseUrl) => {
      const start = await jsonPost(`${baseUrl}/api/run/start`, {
        problemId: 'two-sum',
        language: 'python'
      });
      assert.equal(start.status, 201);
      assert.equal(start.data.run.problemId, 'two-sum');
      assert.equal(start.data.run.language, 'python');

      const switched = await jsonPost(`${baseUrl}/api/run/language`, {
        runId: start.data.run.runId,
        language: 'go'
      });
      assert.equal(switched.status, 200);
      assert.equal(switched.data.run.language, 'go');

      const turn = await jsonPost(`${baseUrl}/api/run/turn`, {
        runId: start.data.run.runId,
        language: 'go',
        code: 'func twoSum(nums []int, target int) []int { seen := map[int]int{}; return nil }',
        message: 'Is my map setup right?'
      });
      assert.equal(turn.status, 200);
      assert.equal(turn.data.run.turnCount, 1);
      assert.equal(turn.data.run.hintCount, 1);
      assert.match(capturedPrompt, /SELECTED LANGUAGE: Go \(Golang\)/);
      assert.match(capturedPrompt, /\[Language: Go \(Golang\)\]/);

      // Custom coding question in Rust
      const customStart = await jsonPost(`${baseUrl}/api/run/start`, {
        problemId: 'custom',
        language: 'rust',
        customProblem: {
          title: 'Invert Binary Tree',
          prompt: 'Swap left and right subtrees recursively in Rust.'
        }
      });
      assert.equal(customStart.status, 201);
      assert.equal(customStart.data.run.problemId, 'custom');
      assert.equal(customStart.data.run.customProblem.title, 'Invert Binary Tree');
    }
  );
});
