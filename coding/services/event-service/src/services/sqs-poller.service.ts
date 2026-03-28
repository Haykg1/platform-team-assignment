import { ReceiveMessageCommand, type SQSClient } from '@aws-sdk/client-sqs';
import type { EventServiceEnv } from '../config/env';
import type { RedisPublisher } from './message-processor.service';
import { processSqsMessage } from './message-processor.service';

export async function runSqsPollLoop(
  env: EventServiceEnv,
  sqs: SQSClient,
  redis: RedisPublisher
): Promise<void> {
  console.log('[event-service] Polling SQS:', env.queueUrl);

  for (;;) {
    const out = await sqs.send(
      new ReceiveMessageCommand({
        QueueUrl: env.queueUrl,
        MaxNumberOfMessages: 1,
        WaitTimeSeconds: 20,
        VisibilityTimeout: 30,
      })
    );

    const messages = out.Messages || [];
    if (messages.length === 0) continue;

    for (const msg of messages) {
      if (!msg.Body || !msg.ReceiptHandle) continue;
      await processSqsMessage(
        sqs,
        env.queueUrl,
        redis,
        env.redisChannel,
        msg.Body,
        msg.ReceiptHandle
      );
    }
  }
}
