export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-xl p-4 md:max-w-4xl">
      <div className="h-28 animate-pulse rounded-3xl bg-orange-500/30" />
      <div className="mt-6 h-6 w-40 animate-pulse rounded bg-gray-500/30" />
      <div className="mt-4 h-16 animate-pulse rounded-2xl bg-gray-500/20" />
      <div className="mt-3 h-16 animate-pulse rounded-2xl bg-gray-500/20" />
      <div className="mt-3 h-16 animate-pulse rounded-2xl bg-gray-500/20" />
    </main>
  );
}