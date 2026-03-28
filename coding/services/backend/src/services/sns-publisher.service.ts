import { SNSClient, PublishCommand } from '@aws-sdk/client-sns';
import type { BackendEnv } from '../config/env';

export function createSnsPublisher(env: BackendEnv) {
  const client = new SNSClient({
    region: env.awsRegion,
    endpoint: env.awsEndpointUrl,
    credentials: {
      accessKeyId: env.awsAccessKeyId,
      secretAccessKey: env.awsSecretAccessKey,
    },
  });

  return {
    publishJson(topicArn: string, subject: string, payload: unknown): void {
      const message = JSON.stringify(payload);
      client
        .send(
          new PublishCommand({
            TopicArn: topicArn,
            Message: message,
            Subject: subject,
          })
        )
        .then(() => {
          console.log('[backend] Published SNS message after /api/welcome');
        })
        .catch((err) => {
          console.error('[backend] SNS publish failed:', err);
        });
    },
  };
}
