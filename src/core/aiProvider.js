import { parseAndValidateAIResponse } from './aiSchema.js';
import { AI_RESPONSE_SCHEMA } from './promptBuilder.js';

export class AIProviderError extends Error {
  /**
   * @param {string} message
   * @param {{ code: string, status?: number, retryable?: boolean }} options
   */
  constructor(message, { code, status = 503, retryable = true }) {
    super(message);
    this.name = 'AIProviderError';
    this.code = code;
    this.status = status;
    this.retryable = retryable;
  }
}

/**
 * Calls the configured Generative AI provider from the server only.
 * Never exposes API keys in errors or responses.
 *
 * @param {ReturnType<import('../config.js').getConfig>} config
 * @param {{ systemInstruction: string, userPrompt: string }} prompt
 * @param {typeof fetch} [fetchImpl]
 */
export async function callAIProvider(config, prompt, fetchImpl = fetch) {
  if (!config.aiConfigured) {
    throw new AIProviderError(
      'No server-side AI provider key is configured yet. Set GEMINI_API_KEY in .env (or configure AI_PROVIDER=openai_compatible).',
      { code: 'AI_NOT_CONFIGURED', status: 503, retryable: true }
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), config.aiTimeoutMs);

  try {
    let rawText;
    if (config.provider === 'gemini') {
      rawText = await callGeminiAPI(config, prompt, controller.signal, fetchImpl);
    } else if (config.provider === 'openai_compatible') {
      rawText = await callOpenAICompatibleAPI(config, prompt, controller.signal, fetchImpl);
    } else {
      throw new AIProviderError(`Unsupported AI_PROVIDER "${config.provider}".`, {
        code: 'AI_UNSUPPORTED_PROVIDER',
        status: 500,
        retryable: false
      });
    }

    try {
      return parseAndValidateAIResponse(rawText);
    } catch (validationErr) {
      throw new AIProviderError(
        `The AI provider returned an unexpected response format (${validationErr.message}).`,
        { code: 'AI_MALFORMED_OUTPUT', status: 502, retryable: true }
      );
    }
  } catch (err) {
    if (err instanceof AIProviderError) {
      throw err;
    }
    if (err?.name === 'AbortError') {
      throw new AIProviderError('The AI request timed out. Please retry.', {
        code: 'AI_TIMEOUT',
        status: 504,
        retryable: true
      });
    }
    throw new AIProviderError(
      'Unable to reach the AI provider right now. Check connectivity or retry.',
      { code: 'AI_NETWORK_ERROR', status: 503, retryable: true }
    );
  } finally {
    clearTimeout(timeout);
  }
}

async function callGeminiAPI(config, prompt, signal, fetchImpl) {
  const model = encodeURIComponent(config.gemini.model);
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

  const res = await fetchImpl(url, {
    method: 'POST',
    signal,
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': config.gemini.apiKey
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: prompt.systemInstruction }]
      },
      contents: [
        {
          role: 'user',
          parts: [{ text: prompt.userPrompt }]
        }
      ],
      generationConfig: {
        temperature: 0.25,
        maxOutputTokens: 900,
        responseMimeType: 'application/json',
        responseSchema: AI_RESPONSE_SCHEMA
      }
    })
  });

  if (!res.ok) {
    if (res.status === 429) {
      throw new AIProviderError(
        'AI free-tier rate limit reached temporarily. Please wait a moment and retry, or use fallback guidance.',
        { code: 'AI_RATE_LIMITED', status: 503, retryable: true }
      );
    }
    if (res.status === 401 || res.status === 403) {
      throw new AIProviderError(
        'Server AI credentials were rejected by the provider. Verify GEMINI_API_KEY in your server environment.',
        { code: 'AI_AUTH_ERROR', status: 503, retryable: true }
      );
    }
    throw new AIProviderError(
      `AI provider returned status ${res.status}. Please retry or use fallback guidance.`,
      { code: 'AI_UPSTREAM_ERROR', status: 503, retryable: true }
    );
  }

  const payload = await res.json();
  const candidateText = payload?.candidates?.[0]?.content?.parts
    ?.map((part) => part?.text || '')
    .join('')
    .trim();

  if (!candidateText) {
    throw new AIProviderError('AI provider returned an empty response.', {
      code: 'AI_EMPTY_RESPONSE',
      status: 502,
      retryable: true
    });
  }

  return candidateText;
}

async function callOpenAICompatibleAPI(config, prompt, signal, fetchImpl) {
  const url = `${config.openaiCompatible.baseUrl}/chat/completions`;
  const headers = { 'Content-Type': 'application/json' };
  if (config.openaiCompatible.apiKey) {
    headers.Authorization = `Bearer ${config.openaiCompatible.apiKey}`;
  }

  const res = await fetchImpl(url, {
    method: 'POST',
    signal,
    headers,
    body: JSON.stringify({
      model: config.openaiCompatible.model,
      temperature: 0.25,
      max_tokens: 900,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: prompt.systemInstruction },
        { role: 'user', content: prompt.userPrompt }
      ]
    })
  });

  if (!res.ok) {
    if (res.status === 429) {
      throw new AIProviderError(
        'AI provider rate limit reached temporarily. Please retry or use fallback guidance.',
        { code: 'AI_RATE_LIMITED', status: 503, retryable: true }
      );
    }
    throw new AIProviderError(
      `AI provider returned status ${res.status}. Please retry or use fallback guidance.`,
      { code: 'AI_UPSTREAM_ERROR', status: 503, retryable: true }
    );
  }

  const payload = await res.json();
  const content = payload?.choices?.[0]?.message?.content;
  if (typeof content !== 'string' || !content.trim()) {
    throw new AIProviderError('AI provider returned an empty completion.', {
      code: 'AI_EMPTY_RESPONSE',
      status: 502,
      retryable: true
    });
  }

  return content;
}
