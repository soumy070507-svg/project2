import crypto from 'node:crypto';

const EPHEMERAL_FALLBACK_KEY = crypto.randomBytes(32);

/**
 * Derives a 32-byte AES-256 key from server-side environment secrets.
 * Falls back to an ephemeral per-process random key in local dev when SESSION_SECRET is unset.
 * @param {NodeJS.ProcessEnv} [env]
 */
export function deriveStateKey(env = process.env) {
  const configured = (env.SESSION_SECRET || '').trim();
  if (configured) {
    return crypto.createHash('sha256').update(`codecoach-state-v1:${configured}`).digest();
  }
  // On serverless environments like Vercel, combine non-public server env material if SESSION_SECRET wasn't set
  const vercelSeed = (env.VERCEL_URL || env.GEMINI_API_KEY || '').trim();
  if (env.VERCEL && vercelSeed) {
    return crypto.createHash('sha256').update(`codecoach-vercel-v1:${vercelSeed}`).digest();
  }
  return EPHEMERAL_FALLBACK_KEY;
}

/**
 * Seals active run state into an opaque, tamper-proof AES-256-GCM token
 * so serverless platforms (e.g. Vercel) can hydrate runs safely without a DB or exposed state.
 *
 * @param {object} state
 * @param {Buffer} [key]
 */
export function sealRunState(state, key = deriveStateKey()) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const payload = JSON.stringify(state);
  const encrypted = Buffer.concat([cipher.update(payload, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `v1.${iv.toString('base64url')}.${authTag.toString('base64url')}.${encrypted.toString('base64url')}`;
}

/**
 * Verifies and decrypts a sealed run token. Returns null if tampered, malformed, or expired.
 *
 * @param {string} token
 * @param {Buffer} [key]
 * @param {number} [maxAgeMs]
 */
export function unsealRunState(token, key = deriveStateKey(), maxAgeMs = 2 * 60 * 60 * 1000) {
  if (typeof token !== 'string' || !token.startsWith('v1.')) {
    return null;
  }
  const parts = token.split('.');
  if (parts.length !== 4) return null;

  try {
    const iv = Buffer.from(parts[1], 'base64url');
    const authTag = Buffer.from(parts[2], 'base64url');
    const encrypted = Buffer.from(parts[3], 'base64url');

    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]).toString('utf8');
    const parsed = JSON.parse(decrypted);

    if (!parsed || typeof parsed !== 'object' || typeof parsed.runId !== 'string') {
      return null;
    }
    if (typeof parsed.createdAt === 'number' && Date.now() - parsed.createdAt > maxAgeMs) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
