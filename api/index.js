import { createRequestHandler } from '../server.js';
import { getConfig, loadLocalEnv } from '../src/config.js';
import { EphemeralRunStore } from '../src/core/runStore.js';

loadLocalEnv();

const sharedStore = new EphemeralRunStore();
const handler = createRequestHandler({
  store: sharedStore,
  getConfigFn: () => getConfig(process.env)
});

export default async function vercelHandler(req, res) {
  return handler(req, res);
}
