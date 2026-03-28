type WelcomeSectionProps = {
  welcome: string | null;
  welcomeMeta: string | null;
  fetchError: string | null;
};

export function WelcomeSection({
  welcome,
  welcomeMeta,
  fetchError,
}: WelcomeSectionProps) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-xl backdrop-blur">
      <h2 className="text-lg font-semibold text-white">Welcome (HTTP)</h2>
      {fetchError ? (
        <p className="mt-3 text-rose-400">
          Could not reach backend: {fetchError}
        </p>
      ) : welcome ? (
        <>
          <p className="mt-3 text-xl text-cyan-300">{welcome}</p>
          {welcomeMeta && (
            <p className="mt-2 text-sm text-slate-500">{welcomeMeta}</p>
          )}
        </>
      ) : (
        <p className="mt-3 text-slate-500">Loading…</p>
      )}
    </section>
  );
}
