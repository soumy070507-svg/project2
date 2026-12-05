import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getConfig, loadLocalEnv } from './src/config.js';
import { callAIProvider } from './src/core/aiProvider.js';
import { answerCodingHelpQuestion } from './src/core/helpChatbot.js';
import { buildVisualizerFrames, getPublicCatalog } from './src/core/problems.js';
import { EphemeralRunStore } from './src/core/runStore.js';
import { TutorService } from './src/core/tutorService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_PUBLIC_DIR = path.join(__dirname, 'public');

const MAX_BODY_BYTES = 32 * 1024;

const MIME_TYPES = Object.freeze({
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
});

const SECURITY_HEADERS = Object.freeze({
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self'; worker-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'"
});

/**
 * Creates the HTTP server with injectable dependencies for testing.
 */
export function createAppServer({
  getConfigFn = () => getConfig(process.env),
  callAI = callAIProvider,
  store = new EphemeralRunStore(),
  publicDir = DEFAULT_PUBLIC_DIR
} = {}) {
  const tutorService = new TutorService({
    store,
    getConfig: getConfigFn,
    callAI
  });

  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
      const pathname = url.pathname;

      if (pathname === '/api/health' && req.method === 'GET') {
        const config = getConfigFn();
        return sendJson(res, 200, {
          ok: true,
          aiConfigured: config.aiConfigured,
          provider: config.provider,
          model: config.aiConfigured ? config.activeModel : null,
          catalog: getPublicCatalog()
        });
      }

      if (pathname === '/api/visualizer' && req.method === 'GET') {
        const problemId = url.searchParams.get('problemId') || 'two-sum';
        return sendJson(res, 200, {
          problemId,
          frames: buildVisualizerFrames(problemId)
        });
      }

      if (pathname === '/api/chat/help' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const result = await answerCodingHelpQuestion({
          config: getConfigFn(),
          question: typeof body?.question === 'string' ? body.question : '',
          problemId: typeof body?.problemId === 'string' ? body.problemId : undefined,
          language: typeof body?.language === 'string' ? body.language : undefined,
          customProblem: body?.customProblem,
          allowFallback: body?.allowFallback === true
        });
        return sendJson(res, 200, result);
      }

      if (pathname === '/api/run/verify-tests' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const result = await tutorService.verifyTests({
          runId: typeof body?.runId === 'string' ? body.runId : '',
          code: typeof body?.code === 'string' ? body.code : '',
          language: typeof body?.language === 'string' ? body.language : undefined,
          customProblem: body?.customProblem,
          clientResults: Array.isArray(body?.clientResults) ? body.clientResults : undefined,
          allowFallback: body?.allowFallback === true
        });
        return sendJson(res, 200, result);
      }

      if (pathname === '/api/run/start' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const run = tutorService.startRun({
          problemId: typeof body?.problemId === 'string' ? body.problemId : undefined,
          language: typeof body?.language === 'string' ? body.language : undefined,
          customProblem: body?.customProblem
        });
        return sendJson(res, 201, { run });
      }

      if (pathname === '/api/run/reset' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const previousRunId = typeof body?.previousRunId === 'string' ? body.previousRunId : undefined;
        const run = tutorService.resetAndStartNewRun(previousRunId, {
          problemId: typeof body?.problemId === 'string' ? body.problemId : undefined,
          language: typeof body?.language === 'string' ? body.language : undefined,
          customProblem: body?.customProblem
        });
        return sendJson(res, 200, { run });
      }

      if (pathname === '/api/run/language' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const runId = typeof body?.runId === 'string' ? body.runId : '';
        const language = typeof body?.language === 'string' ? body.language : 'concept';
        const run = tutorService.setRunLanguage({ runId, language });
        return sendJson(res, 200, { run });
      }

      if (pathname === '/api/run/turn' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const runId = typeof body?.runId === 'string' ? body.runId : '';
        const message = typeof body?.message === 'string' ? body.message : '';
        const code = typeof body?.code === 'string' ? body.code : '';
        const language = typeof body?.language === 'string' ? body.language : undefined;
        const customProblem = body?.customProblem;
        const intent = body?.intent === 'show_solution' ? 'show_solution' : 'submit';
        const allowFallback = body?.allowFallback === true;
        const bypassTestGate = body?.bypassTestGate === true;

        const result = await tutorService.submitTurn({
          runId,
          message,
          code,
          language,
          customProblem,
          intent,
          allowFallback,
          bypassTestGate
        });
        return sendJson(res, 200, result);
      }

      if (pathname.startsWith('/api/')) {
        return sendJson(res, 404, { error: 'API endpoint not found.', code: 'NOT_FOUND' });
      }

      if (req.method !== 'GET' && req.method !== 'HEAD') {
        return sendJson(res, 405, { error: 'Method not allowed.', code: 'METHOD_NOT_ALLOWED' });
      }

      return await serveStaticFile(publicDir, pathname, req.method, res);
    } catch (err) {
      const status = Number.isInteger(err?.status) ? err.status : 500;
      const code = typeof err?.code === 'string' ? err.code : 'INTERNAL_ERROR';
      const payload = {
        error: status >= 500 && !err?.code ? 'An unexpected server error occurred.' : err.message,
        code,
        retryable: Boolean(err?.retryable),
        fallbackAvailable: Boolean(err?.fallbackAvailable),
        turnConsumed: err?.turnConsumed === true
      };
      return sendJson(res, status, payload);
    }
  });
}

async function readJsonBody(req) {
  const chunks = [];
  let totalBytes = 0;

  for await (const chunk of req) {
    totalBytes += chunk.length;
    if (totalBytes > MAX_BODY_BYTES) {
      const err = new Error('Request payload too large.');
      err.status = 413;
      err.code = 'PAYLOAD_TOO_LARGE';
      throw err;
    }
    chunks.push(chunk);
  }

  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};

  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('JSON body must be an object.');
    }
    return parsed;
  } catch {
    const err = new Error('Invalid JSON request body.');
    err.status = 400;
    err.code = 'INVALID_JSON';
    throw err;
  }
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

async function serveStaticFile(publicDir, pathname, method, res) {
  const normalized = pathname === '/' ? '/index.html' : pathname;
  const resolvedRoot = path.resolve(publicDir);
  const filePath = path.resolve(resolvedRoot, `.${normalized}`);

  if (!filePath.startsWith(resolvedRoot + path.sep) && filePath !== path.join(resolvedRoot, 'index.html')) {
    return sendJson(res, 403, { error: 'Forbidden', code: 'FORBIDDEN' });
  }

  try {
    const stat = await fs.stat(filePath);
    if (!stat.isFile()) {
      return sendJson(res, 404, { error: 'File not found', code: 'NOT_FOUND' });
    }
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const content = await fs.readFile(filePath);

    res.writeHead(200, {
      ...SECURITY_HEADERS,
      'Content-Type': contentType,
      'Content-Length': content.length
    });
    if (method === 'HEAD') {
      return res.end();
    }
    return res.end(content);
  } catch {
    return sendJson(res, 404, { error: 'Not found', code: 'NOT_FOUND' });
  }
}

// Start server directly when run as entry point
const isMain = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isMain) {
  loadLocalEnv();
  const config = getConfig(process.env);
  const server = createAppServer({ getConfigFn: () => getConfig(process.env) });
  server.listen(config.port, () => {
    console.log(
      `AI Learning Companion listening on http://localhost:${config.port} (AI provider: ${config.provider}, configured: ${config.aiConfigured})`
    );
  });
}
