import { login, signup } from "./actions";

export const metadata = { title: "Log in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>;
}) {
  const { error, message } = await searchParams;
  const input = "rounded-xl border border-gray-500/40 bg-transparent p-3";

  return (
    <main className="mx-auto w-full max-w-sm pb-10">
      <header className="rounded-b-3xl bg-orange-600 p-5 text-white">
        <h1 className="text-3xl font-extrabold tracking-tight">Swiggy CampusX</h1>
        <p className="mt-1">Log in to order from campus cafes</p>
      </header>

      <div className="flex flex-col gap-8 p-4">
        <form action={login} className="mt-2 flex flex-col gap-3">
          <h2 className="text-xl font-bold">Log in</h2>
          <input name="email" type="email" placeholder="Email" required className={input} />
          <input name="password" type="password" placeholder="Password" required className={input} />
          {error && <p className="text-red-500">Wrong email or password.</p>}
          {message && <p className="text-orange-500">{message}</p>}
          <button className="rounded-xl bg-orange-600 p-3 font-bold text-white">Log in</button>
        </form>

        <form action={signup} className="flex flex-col gap-3 border-t border-gray-500/30 pt-6">
          <h2 className="text-xl font-bold">New student? Sign up</h2>
          <input name="name" placeholder="Full name" required className={input} />
          <input name="email" type="email" placeholder="Email" required className={input} />
          <input name="password" type="password" placeholder="Password (6+ characters)" minLength={6} required className={input} />
          <button className="rounded-xl border-2 border-orange-600 p-3 font-bold text-orange-500">Create account</button>
        </form>
      </div>
    </main>
  );
}