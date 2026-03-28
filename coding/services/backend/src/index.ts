import { loadBackendEnv } from './config/env';
import { createApp } from './app';

const env = loadBackendEnv();
const app = createApp(env);

app.listen(env.port, '0.0.0.0', () => {
  console.log(`[backend] Listening on http://0.0.0.0:${env.port}`);
});
