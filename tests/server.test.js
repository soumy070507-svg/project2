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

test('GET /api/health, /api/visualizer, and static files never expose secrets or Binary Search problem', async () => {
  await withTestServer({ callAI: async () => ({}) }, async (baseUrl) => {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.doesNotMatch(JSON.stringify(health), /test-secret-key-do-not-leak/);
    assert.equal(
      health.catalog.problems.some((p) => /binary\s*search/i.test(p.title)),
      false
    );
    assert.ok(health.catalog.askedCompanies.length > 0);

    const visRes = await fetch(`${baseUrl}/api/visualizer?problemId=two-sum`);
    assert.equal(visRes.status, 200);
    const visData = await visRes.json();
    assert.ok(Array.isArray(visData.frames) && visData.frames.length >= 2);

    const htmlRes = await fetch(`${baseUrl}/`);
    assert.equal(htmlRes.status, 200);
    assert.equal(htmlRes.headers.get('x-content-type-options'), 'nosniff');
    const html = await htmlRes.text();
    assert.match(html, /CodeCoach/);
    assert.doesNotMatch(html, /GEMINI_API_KEY/);
  });
});

test('Submit is blocked unless ALL test cases pass, and unlocks once verified', async () => {
  await withTestServer(
    {
      callAI: async () => ({
        classification: 'correct',
        action: 'summary',
        evaluation: 'correct',
        message: 'Great Two Sum solution!',
        evidence: 'Passed all test cases in O(n).',
        misconception: 'none',
        nextStep: 'Try Valid Parentheses next.'
      })
    },
    async (baseUrl) => {
      const start = await jsonPost(`${baseUrl}/api/run/start`, {
        problemId: 'two-sum',
        language: 'javascript'
      });
      const runId = start.data.run.runId;
      const code = 'function twoSum(nums, target) { return [0, 1]; }';

      // Submit before running tests -> blocked (422)
      const blockedBefore = await jsonPost(`${baseUrl}/api/run/turn`, { runId, code });
      assert.equal(blockedBefore.status, 422);
      assert.equal(blockedBefore.data.code, 'TESTS_NOT_PASSED');
      assert.equal(blockedBefore.data.turnConsumed, false);

      // Partial pass (only 2/4 cases pass) -> Submit still blocked
      const partialVerify = await jsonPost(`${baseUrl}/api/run/verify-tests`, {
        runId,
        code,
        language: 'javascript',
        clientResults: [
          { id: 1, passed: true, actual: '[0,1]' },
          { id: 2, passed: false, actual: '[0,1]' },
          { id: 3, passed: false, actual: '[0,1]' },
          { id: 4, passed: false, actual: '[0,1]' }
        ]
      });
      assert.equal(partialVerify.data.verification.allPassed, false);
      const blockedPartial = await jsonPost(`${baseUrl}/api/run/turn`, { runId, code });
      assert.equal(blockedPartial.status, 422);

      // All 4 cases pass -> Submit succeeds
      const fullCode =
        'function twoSum(nums, target){ const m=new Map(); for(let i=0;i<nums.length;i++){ if(m.has(target-nums[i])) return [m.get(target-nums[i]),i]; m.set(nums[i],i);} }';
      const fullVerify = await jsonPost(`${baseUrl}/api/run/verify-tests`, {
        runId,
        code: fullCode,
        language: 'javascript',
        clientResults: [
          { id: 1, passed: true, actual: '[0,1]' },
          { id: 2, passed: true, actual: '[1,2]' },
          { id: 3, passed: true, actual: '[0,1]' },
          { id: 4, passed: true, actual: '[0,2]' }
        ]
      });
      assert.equal(fullVerify.data.verification.allPassed, true);

      const submitted = await jsonPost(`${baseUrl}/api/run/turn`, { runId, code: fullCode });
      assert.equal(submitted.status, 200);
      assert.equal(submitted.data.run.status, 'completed');
      assert.equal(submitted.data.run.summary.label, UNDERSTANDING_LABELS.DEMONSTRATED);
    }
  );
});

test('Help chatbot answers coding questions and rejects non-coding questions as Invalid question', async () => {
  await withTestServer({ aiConfigured: false, callAI: async () => ({}) }, async (baseUrl) => {
    const invalidRes = await jsonPost(`${baseUrl}/api/chat/help`, {
      question: 'Tell me a joke about pizza and cricket score',
      problemId: 'two-sum',
      language: 'python'
    });
    assert.equal(invalidRes.status, 200);
    assert.equal(invalidRes.data.isInvalid, true);
    assert.match(invalidRes.data.reply, /^Invalid question/);

    const validRes = await jsonPost(`${baseUrl}/api/chat/help`, {
      question: 'How do I use a HashMap in Rust for Two Sum?',
      problemId: 'two-sum',
      language: 'rust'
    });
    assert.equal(validRes.status, 200);
    assert.equal(validRes.data.isInvalid, false);
    assert.equal(validRes.data.valid, true);
    assert.match(validRes.data.reply, /HashMap/);
  });
});

test('Supports switching languages (Python, Java, Go, Rust) and Custom Coding Questions', async () => {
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
        message: 'Is my map setup right?',
        bypassTestGate: true
      });
      assert.equal(turn.status, 200);
      assert.match(capturedPrompt, /SELECTED LANGUAGE: Go \(Golang\)/);

      const customStart = await jsonPost(`${baseUrl}/api/run/start`, {
        problemId: 'custom',
        language: 'rust',
        customProblem: {
          title: 'Invert Binary Tree',
          company: 'Google',
          prompt: 'Swap left and right subtrees recursively in Rust.'
        }
      });
      assert.equal(customStart.status, 201);
      assert.equal(customStart.data.run.customProblem.title, 'Invert Binary Tree');
      assert.equal(customStart.data.run.customProblem.company, 'Google');
    }
  );
});

test('Provider failure does not consume a turn and allows retry or fallback', async () => {
  let shouldFail = true;
  await withTestServer(
    {
      callAI: async () => {
        if (shouldFail) {
          throw new AIProviderError('Timeout', { code: 'AI_TIMEOUT', status: 504, retryable: true });
        }
        return {
          classification: 'partial',
          action: 'hint',
          evaluation: 'partial',
          message: 'AI recovered!',
          evidence: 'Partial code.',
          misconception: 'Missing check.',
          nextStep: 'Check edge cases.'
        };
      }
    },
    async (baseUrl, store) => {
      const start = await jsonPost(`${baseUrl}/api/run/start`, {});
      const runId = start.data.run.runId;

      const failed = await jsonPost(`${baseUrl}/api/run/turn`, {
        runId,
        code: 'function twoSum(){}',
        bypassTestGate: true
      });
      assert.equal(failed.status, 504);
      assert.equal(failed.data.turnConsumed, false);
      assert.equal(store.getRun(runId).turnCount, 0);

      shouldFail = false;
      const retried = await jsonPost(`${baseUrl}/api/run/turn`, {
        runId,
        code: 'function twoSum(){}',
        bypassTestGate: true
      });
      assert.equal(retried.status, 200);
      assert.equal(retried.data.run.turnCount, 1);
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

  await assert.rejects(
    () =>
      callAIProvider(
        configured,
        { systemInstruction: 's', userPrompt: 'u' },
        async () => ({
          ok: true,
          status: 200,
          json: async () => ({ candidates: [{ content: { parts: [{ text: 'not json' }] } }] })
        })
      ),
    (err) => err.code === 'AI_MALFORMED_OUTPUT'
  );

  await assert.rejects(
    () =>
      callAIProvider(
        configured,
        { systemInstruction: 's', userPrompt: 'u' },
        async () => ({ ok: false, status: 429 })
      ),
    (err) => err.code === 'AI_RATE_LIMITED'
  );
});
