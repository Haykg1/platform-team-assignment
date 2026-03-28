import Redis from 'ioredis';

export function createRedisPublisher(redisUrl: string, channel: string) {
  const redis = new Redis(redisUrl);

  return {
    async publishJson(payload: unknown): Promise<void> {
      await redis.publish(channel, JSON.stringify(payload));
    },
    disconnect(): void {
      redis.disconnect();
    },
  };
}
