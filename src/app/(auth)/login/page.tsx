import Link from "next/link";
import { login, signup } from "./actions";
import PasswordInput from "@/components/shared/PasswordInput";

export const metadata = { title: "Log in" };

const perks = [
  "Preorder and skip the queue",
  "See what is available right now",
  "Pickup or delivery to your hostel",
  "Rate dishes and earn SVIGITY Coins",
];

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
    <main className="mx-auto w-full max-w-sm pb-10 md:grid md:min-h-screen md:max-w-none md:grid-cols-2 md:pb-0">
      <header className="rounded-b-3xl bg-gradient-to-br from-brand to-brand-dark p-6 pb-10 text-white md:flex md:flex-col md:justify-center md:rounded-none md:p-16">
        <p className="text-sm font-bold uppercase tracking-wide opacity-90">VIT Bhopal</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight md:text-5xl">Swiggy CampusX</h1>
        <p className="mt-2 font-medium md:mt-4 md:text-xl">Every Cafe. Every Craving. Every Campus.</p>
        <ul className="mt-10 hidden max-w-md flex-col gap-3 md:flex">
          {perks.map((perk) => (
            <li key={perk} className="flex items-center gap-3 font-bold">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/25" aria-hidden="true">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m5 12 5 5 9-10" />
                </svg>
              </span>
              {perk}
            </li>
          ))}
        </ul>
      </header>

      <div className="-mt-5 px-4 md:mt-0 md:flex md:items-center md:justify-center md:px-10">
        <div className="md:w-full md:max-w-sm">
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-surface p-1 shadow-sm md:shadow-none">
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
              <PasswordInput name="password" autoComplete="current-password" placeholder="Password" required aria-label="Password" className={input} />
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
              <PasswordInput name="password" autoComplete="new-password" placeholder="Password (6+ characters)" minLength={6} required aria-label="Password" className={input} />
              <button className="mt-1 w-full rounded-xl bg-brand-dark p-3.5 text-lg font-extrabold text-white">Create account</button>
              <p className="text-center text-sm text-gray-600">
                Already have an account? <Link href="/login" className="font-bold text-brand-dark underline">Log in</Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
