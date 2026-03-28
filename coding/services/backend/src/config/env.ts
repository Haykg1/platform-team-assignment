export type BackendEnv = {
  port: number;
  frontendOrigin: string;
  snsTopicArn: string;
  awsRegion: string;
  awsEndpointUrl?: string;
  awsAccessKeyId: string;
  awsSecretAccessKey: string;
};

export function loadBackendEnv(): BackendEnv {
  return {
    port: Number(process.env.PORT) || 4000,
    frontendOrigin: process.env.FRONTEND_ORIGIN || 'http://localhost:3000',
    snsTopicArn:
      process.env.SNS_TOPIC_ARN ||
      'arn:aws:sns:eu-central-1:000000000000:welcome-topic',
    awsRegion: process.env.AWS_DEFAULT_REGION || 'eu-central-1',
    awsEndpointUrl: process.env.AWS_ENDPOINT_URL,
    awsAccessKeyId: process.env.AWS_ACCESS_KEY_ID || 'test',
    awsSecretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'test',
  };
}
