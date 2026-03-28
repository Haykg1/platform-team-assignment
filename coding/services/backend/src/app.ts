import express from 'express';
import cors from 'cors';
import type { BackendEnv } from './config/env';
import { createSnsPublisher } from './services/sns-publisher.service';
import { buildWelcomeBody } from './services/welcome.service';

export function createApp(env: BackendEnv) {
  const sns = createSnsPublisher(env);
  const app = express();

  app.use(cors({ origin: env.frontendOrigin }));

  app.get('/api/welcome', (_req, res) => {
    const body = buildWelcomeBody();
    res.json(body);
    sns.publishJson(env.snsTopicArn, 'welcome-trigger', body);
  });

  app.get('/health', (_req, res) => {
    res.status(200).send('ok');
  });

  return app;
}
