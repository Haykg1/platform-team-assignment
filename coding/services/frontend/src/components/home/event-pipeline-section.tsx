import { formatPayload } from '@/lib/format-payload';

type EventPipelineSectionProps = {
  eventPayload: string | null;
  sseConnected: boolean;
};

export function EventPipelineSection({
  eventPayload,
  sseConnected,
}: EventPipelineSectionProps) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-xl backdrop-blur">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-white">
          Event pipeline (SSE / Redis)
        </h2>
        <span
          className={
            sseConnected
              ? 'rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-medium text-emerald-400'
              : 'rounded-full bg-amber-500/20 px-3 py-1 text-xs font-medium text-amber-400'
          }
        >
          {sseConnected ? 'SSE connected' : 'SSE reconnecting…'}
        </span>
      </div>
      {!eventPayload ? (
        <p className="mt-3 text-slate-500">
          Waiting for Redis notification from the event service…
        </p>
      ) : (
        <pre className="mt-4 max-h-80 overflow-auto rounded-lg bg-slate-950 p-4 text-sm text-emerald-300">
          {formatPayload(eventPayload)}
        </pre>
      )}
    </section>
  );
}
