import { loadEventServiceEnv } from './config/env';
import { createSqsClient } from './services/sqs-client.service';
import { createRedisPublisher } from './services/redis-publisher.service';
import { runSqsPollLoop } from './services/sqs-poller.service';

const env = loadEventServiceEnv();
const sqs = createSqsClient(env);
const redis = createRedisPublisher(env.redisUrl, env.redisChannel);

runSqsPollLoop(env, sqs, redis).catch((err) => {
  console.error('[event-service] Fatal:', err);
  redis.disconnect();
  process.exit(1);
});
