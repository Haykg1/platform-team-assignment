import { NextRequest } from 'next/server';
import Redis from 'ioredis';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
  const channel = process.env.REDIS_CHANNEL || 'event-notifications';

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const redis = new Redis(redisUrl);

      const send = (data: string) => {
        controller.enqueue(encoder.encode(`data: ${data}\n\n`));
      };

      try {
        await redis.subscribe(channel);
        send(JSON.stringify({ type: 'connected', channel }));

        const onMessage = (_ch: string, message: string) => {
          send(message);
        };
        redis.on('message', onMessage);

        request.signal.addEventListener('abort', () => {
          redis.off('message', onMessage);
          redis.disconnect();
          try {
            controller.close();
          } catch {
            /* ignore */
          }
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        send(JSON.stringify({ type: 'error', message: msg }));
        redis.disconnect();
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}
