import {
  DeleteMessageCommand,
  type SQSClient,
} from '@aws-sdk/client-sqs';
import { parseSnsEnvelope } from '../parsers/sns-envelope.parser';

export type RedisPublisher = {
  publishJson(payload: unknown): Promise<void>;
};

export async function processSqsMessage(
  sqs: SQSClient,
  queueUrl: string,
  redis: RedisPublisher,
  channel: string,
  body: string,
  receiptHandle: string
): Promise<void> {
  const originalMessage = parseSnsEnvelope(body);
  const processedAt = new Date().toISOString();
  const payload = {
    source: 'event-service',
    originalMessage,
    processedAt,
    proof: 'Processed by Event Service',
  };

  await redis.publishJson(payload);
  console.log('[event-service] Published to Redis channel', channel);

  await sqs.send(
    new DeleteMessageCommand({
      QueueUrl: queueUrl,
      ReceiptHandle: receiptHandle,
    })
  );
  console.log('[event-service] Deleted SQS message');
}
