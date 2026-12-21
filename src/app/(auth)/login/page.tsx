import { login } from "./actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <form action={login} className="mx-auto mt-20 flex max-w-sm flex-col gap-3 p-4">
      <h1 className="text-2xl font-bold">CampusX Login</h1>
      <input name="email" type="email" placeholder="Email" required className="rounded border p-2" />
      <input name="password" type="password" placeholder="Password" required className="rounded border p-2" />
      {error && <p className="text-red-500">Wrong email or password.</p>}
      <button className="rounded bg-orange-500 p-2 text-white">Log in</button>
    </form>
  );
}