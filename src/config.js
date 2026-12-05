import fs from 'node:fs';
import path from 'node:path';

/**
 * Loads key=value pairs from a local .env file into process.env if not already defined.
 * Existing process.env values always take precedence.
 *
 * @param {string} [envPath]
 */
export function loadLocalEnv(envPath = path.resolve(process.cwd(), '.env')) {
  if (!fs.existsSync(envPath)) {
    return;
  }

  const content = fs.readFileSync(envPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;

    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

/**
 * Reads runtime configuration from environment variables.
 *
 * @param {NodeJS.ProcessEnv} [env]
 */
export function getConfig(env = process.env) {
  const provider = (env.AI_PROVIDER || 'gemini').trim().toLowerCase();
  const port = Number.parseInt(env.PORT || '3000', 10);
  // Keep timeout strictly under Vercel's 10s free-tier lambda limit when running on Vercel
  const defaultTimeout = env.VERCEL ? '8000' : '15000';
  const timeoutMs = Number.parseInt(env.AI_TIMEOUT_MS || defaultTimeout, 10);

  const geminiApiKey = (env.GEMINI_API_KEY || '').trim();
  const geminiModel = (env.GEMINI_MODEL || 'gemini-2.5-flash').trim();

  const openAiBaseUrl = (env.AI_BASE_URL || '').trim().replace(/\/+$/, '');
  const openAiApiKey = (env.AI_API_KEY || '').trim();
  const openAiModel = (env.AI_MODEL || '').trim();

  const isPlaceholder = (val) =>
    !val ||
    val === 'your_gemini_api_key_here' ||
    val === 'your_provider_api_key_here';

  let aiConfigured = false;
  let activeModel = geminiModel;

  if (provider === 'gemini') {
    aiConfigured = !isPlaceholder(geminiApiKey);
    activeModel = geminiModel;
  } else if (provider === 'openai_compatible') {
    // Local servers like Ollama may not need an API key if AI_BASE_URL is localhost
    const isLocalUrl =
      openAiBaseUrl.startsWith('http://localhost') ||
      openAiBaseUrl.startsWith('http://127.0.0.1');
    aiConfigured = Boolean(openAiBaseUrl && openAiModel && (isLocalUrl || !isPlaceholder(openAiApiKey)));
    activeModel = openAiModel;
  }

  return {
    port: Number.isFinite(port) && port > 0 ? port : 3000,
    aiTimeoutMs: Number.isFinite(timeoutMs) && timeoutMs >= 1000 ? timeoutMs : 20000,
    provider,
    aiConfigured,
    activeModel,
    gemini: {
      apiKey: isPlaceholder(geminiApiKey) ? '' : geminiApiKey,
      model: geminiModel
    },
    openaiCompatible: {
      baseUrl: openAiBaseUrl,
      apiKey: isPlaceholder(openAiApiKey) ? '' : openAiApiKey,
      model: openAiModel
    }
  };
}
