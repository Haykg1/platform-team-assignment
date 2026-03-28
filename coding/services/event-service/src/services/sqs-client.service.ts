import { SQSClient } from '@aws-sdk/client-sqs';
import type { EventServiceEnv } from '../config/env';

export function createSqsClient(env: EventServiceEnv) {
  return new SQSClient({
    region: env.awsRegion,
    endpoint: env.awsEndpointUrl,
    credentials: {
      accessKeyId: env.awsAccessKeyId,
      secretAccessKey: env.awsSecretAccessKey,
    },
  });
}
