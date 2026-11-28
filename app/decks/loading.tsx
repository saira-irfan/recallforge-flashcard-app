export default function DecksLoading() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <div className="h-8 w-64 animate-pulse rounded-lg bg-slate-200" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded-lg bg-slate-200" />
      </div>

      <div className="h-28 w-full animate-pulse rounded-2xl bg-slate-200" />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((slot) => (
          <div
            key={slot}
            className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white p-4"
          >
            <div className="h-36 rounded-xl bg-slate-200" />
            <div className="mt-4 h-5 w-3/4 rounded bg-slate-200" />
            <div className="mt-2 h-4 w-full rounded bg-slate-200" />
            <div className="mt-6 h-9 w-full rounded-xl bg-slate-200" />
          </div>
        ))}
      </div>
    </div>
  );
}
