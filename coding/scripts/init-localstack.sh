#!/bin/bash
set -euo pipefail

echo "Creating SNS topic and SQS queue (LocalStack)..."

TOPIC_ARN=$(awslocal sns create-topic --name welcome-topic --region eu-central-1 --query 'TopicArn' --output text)
QUEUE_URL=$(awslocal sqs create-queue --queue-name front-to-back --region eu-central-1 --query 'QueueUrl' --output text)
QUEUE_ARN=$(awslocal sqs get-queue-attributes --queue-url "$QUEUE_URL" --attribute-names QueueArn --region eu-central-1 --query 'Attributes.QueueArn' --output text)

awslocal sns subscribe \
  --topic-arn "$TOPIC_ARN" \
  --protocol sqs \
  --notification-endpoint "$QUEUE_ARN" \
  --region eu-central-1

echo "SNS topic: $TOPIC_ARN"
echo "SQS queue URL: $QUEUE_URL"
echo "LocalStack SNS/SQS setup complete."
