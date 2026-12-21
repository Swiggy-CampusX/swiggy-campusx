import { login, signup } from "./actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>;
}) {
  const { error, message } = await searchParams;
  const input = "rounded border p-2";

  return (
    <main className="mx-auto mt-12 flex max-w-sm flex-col gap-8 p-4">
      <form action={login} className="flex flex-col gap-3">
        <h1 className="text-2xl font-bold">CampusX Login</h1>
        <input name="email" type="email" placeholder="Email" required className={input} />
        <input name="password" type="password" placeholder="Password" required className={input} />
        {error && <p className="text-red-500">Wrong email or password.</p>}
        {message && <p className="text-orange-500">{message}</p>}
        <button className="rounded bg-orange-500 p-2 text-white">Log in</button>
      </form>

      <form action={signup} className="flex flex-col gap-3">
        <h2 className="text-xl font-bold">New student? Sign up</h2>
        <input name="name" placeholder="Full name" required className={input} />
        <input name="email" type="email" placeholder="Email" required className={input} />
        <input name="password" type="password" placeholder="Password (6+ characters)" minLength={6} required className={input} />
        <button className="rounded border border-orange-500 p-2">Create account</button>
      </form>
    </main>
  );
}
