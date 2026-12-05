import { createRequestHandler } from '../src/httpHandler.js';
import { getConfig, loadLocalEnv } from '../src/config.js';
import { EphemeralRunStore } from '../src/core/runStore.js';

loadLocalEnv();

const sharedStore = new EphemeralRunStore();
const handleRequest = createRequestHandler({
  store: sharedStore,
  getConfigFn: () => getConfig(process.env)
});

export default async function vercelHandler(req, res) {
  try {
    return await handleRequest(req, res);
  } catch (err) {
    console.error('Unhandled serverless error:', err);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ error: 'Serverless request failed.', code: 'SERVERLESS_ERROR' }));
  }
}
