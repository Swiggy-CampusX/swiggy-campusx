export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-xl p-4 md:max-w-4xl" aria-busy="true" aria-label="Loading">
      <div className="shimmer h-12 rounded-xl" />
      <div className="mt-5 flex gap-3 overflow-hidden">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="shimmer h-24 w-24 shrink-0 rounded-2xl" />
        ))}
      </div>
      <div className="shimmer mt-6 h-6 w-44 rounded" />
      {[0, 1, 2].map((i) => (
        <div key={i} className="mt-4 flex gap-4">
          <div className="shimmer h-24 w-24 shrink-0 rounded-2xl" />
          <div className="flex-1 pt-2">
            <div className="shimmer h-5 w-3/4 rounded" />
            <div className="shimmer mt-3 h-4 w-1/2 rounded" />
          </div>
        </div>
      ))}
    </main>
  );
}