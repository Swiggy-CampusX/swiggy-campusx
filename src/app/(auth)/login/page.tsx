import Link from "next/link";
import { login, signup } from "./actions";

export const metadata = { title: "Log in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string; mode?: string }>;
}) {
  const { error, message, mode } = await searchParams;
  const signingUp = mode === "signup";

  const input =
    "w-full rounded-xl border border-gray-300 bg-white p-3.5 font-medium outline-none placeholder:text-gray-500 focus:border-brand focus:ring-2 focus:ring-brand/30";
  const tab = (active: boolean) =>
    `flex-1 rounded-lg py-2 text-center font-extrabold ${active ? "bg-white shadow-sm" : "text-gray-500"}`;

  return (
    <main className="mx-auto w-full max-w-sm pb-10 md:mt-8">
      <header className="rounded-b-3xl bg-gradient-to-br from-brand to-brand-dark p-6 pb-10 text-white md:rounded-3xl">
        <p className="text-sm font-bold uppercase tracking-wide opacity-90">VIT Bhopal</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight">Swiggy CampusX</h1>
        <p className="mt-2 font-medium">Every Cafe. Every Craving. Every Campus.</p>
      </header>

      <div className="-mt-5 px-4">
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-surface p-1 shadow-sm">
          <Link href="/login" className={tab(!signingUp)} aria-current={!signingUp ? "page" : undefined}>
            Log in
          </Link>
          <Link href="/login?mode=signup" className={tab(signingUp)} aria-current={signingUp ? "page" : undefined}>
            Sign up
          </Link>
        </div>

        {message && (
          <p role="status" className="mt-4 rounded-xl bg-orange-50 p-3 text-sm font-semibold text-brand-dark">
            {message}
          </p>
        )}

        {!signingUp ? (
          <form action={login} className="mt-5 flex flex-col gap-3">
            <h2 className="text-xl font-extrabold">Welcome back</h2>
            <input name="email" type="email" autoComplete="email" placeholder="Email" required aria-label="Email" className={input} />
            <input name="password" type="password" autoComplete="current-password" placeholder="Password" required aria-label="Password" className={input} />
            {error && <p role="alert" className="text-sm font-semibold text-red-600">Wrong email or password.</p>}
            <button className="mt-1 w-full rounded-xl bg-brand-dark p-3.5 text-lg font-extrabold text-white">Log in</button>
            <p className="text-center text-sm text-gray-600">
              New student? <Link href="/login?mode=signup" className="font-bold text-brand-dark underline">Create an account</Link>
            </p>
          </form>
        ) : (
          <form action={signup} className="mt-5 flex flex-col gap-3">
            <h2 className="text-xl font-extrabold">Create your account</h2>
            <input name="name" autoComplete="name" placeholder="Full name" required aria-label="Full name" className={input} />
            <input name="email" type="email" autoComplete="email" placeholder="Email" required aria-label="Email" className={input} />
            <input name="password" type="password" autoComplete="new-password" placeholder="Password (6+ characters)" minLength={6} required aria-label="Password" className={input} />
            <button className="mt-1 w-full rounded-xl bg-brand-dark p-3.5 text-lg font-extrabold text-white">Create account</button>
            <p className="text-center text-sm text-gray-600">
              Already have an account? <Link href="/login" className="font-bold text-brand-dark underline">Log in</Link>
            </p>
          </form>
        )}
      </div>
    </main>
  );
}
