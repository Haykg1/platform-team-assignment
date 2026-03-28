export type EventServiceEnv = {
  queueUrl: string;
  redisUrl: string;
  redisChannel: string;
  awsRegion: string;
  awsEndpointUrl?: string;
  awsAccessKeyId: string;
  awsSecretAccessKey: string;
};

export function loadEventServiceEnv(): EventServiceEnv {
  return {
    queueUrl:
      process.env.SQS_QUEUE_URL ||
      'http://localhost:4566/000000000000/front-to-back',
    redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
    redisChannel: process.env.REDIS_CHANNEL || 'event-notifications',
    awsRegion: process.env.AWS_DEFAULT_REGION || 'eu-central-1',
    awsEndpointUrl: process.env.AWS_ENDPOINT_URL,
    awsAccessKeyId: process.env.AWS_ACCESS_KEY_ID || 'test',
    awsSecretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'test',
  };
}
