"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 p-8 text-center">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="opacity-70">We could not load this page. Check your connection and try again.</p>
      <button onClick={reset} className="rounded-xl bg-orange-600 px-6 py-3 font-bold text-white">
        Try again
      </button>
    </main>
  );
}