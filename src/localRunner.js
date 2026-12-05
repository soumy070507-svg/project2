import { getConfig, loadLocalEnv } from './config.js';
import { createAppServer } from './httpHandler.js';

loadLocalEnv();
const config = getConfig(process.env);
const server = createAppServer({ getConfigFn: () => getConfig(process.env) });

server.listen(config.port, () => {
  console.log(
    `CodeCoach Studio listening on http://localhost:${config.port} (AI provider: ${config.provider}, configured: ${config.aiConfigured})`
  );
});
