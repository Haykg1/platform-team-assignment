export function PageHeader() {
  return (
    <header>
      <p className="text-sm font-medium uppercase tracking-widest text-cyan-400">
        Moonshot
      </p>
      <h1 className="mt-2 text-3xl font-bold text-white md:text-4xl">
        Event-driven microservices (local)
      </h1>
      <p className="mt-3 text-slate-400">
        Backend returns a welcome message over HTTP, publishes to SNS → SQS →
        Event Service → Redis. This page listens via Server-Sent Events.
      </p>
    </header>
  );
}
