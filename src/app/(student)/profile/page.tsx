import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { logout } from "../../(auth)/login/actions";

async function save(formData: FormData) {
  "use server";
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: location } = await supabase
    .from("campus_locations").select("id, college_id")
    .eq("id", String(formData.get("location"))).single();
  if (!location) redirect("/profile?status=error");

  const { error } = await supabase
    .from("profiles")
    .update({ college_id: location.college_id, location_id: location.id })
    .eq("id", user.id);
  redirect(`/profile?status=${error ? "error" : "saved"}`);
}

export const metadata = { title: "Profile" };

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles").select("full_name, location_id").eq("id", user.id).single();
  const { data: colleges } = await supabase
    .from("colleges").select("name, campus_locations(id, name)");

  const name = profile?.full_name?.trim() || "Student";
  const links = [
    { href: "/orders", label: "Your orders" },
    { href: "/rewards", label: "Rewards and coins" },
  ];

  return (
    <main className="mx-auto w-full max-w-xl px-4 pb-10 pt-4 md:max-w-4xl">
      <h1 className="text-2xl font-extrabold">Profile</h1>

      <section className="mt-4 flex items-center gap-4 rounded-2xl bg-orange-50 p-4">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-dark text-2xl font-extrabold text-white" aria-hidden="true">
          {name[0].toUpperCase()}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-lg font-extrabold">{name}</span>
          <span className="block truncate text-sm text-gray-600">{user.email}</span>
        </span>
      </section>

      <form action={save} className="mt-8">
        <h2 className="text-xl font-extrabold">Where are you on campus?</h2>
        <p className="text-sm text-gray-600">
          We use this as your default delivery spot.
        </p>

        {colleges?.map((college) => (
          <fieldset key={college.name} className="mt-3">
            <legend className="text-sm font-bold text-gray-500">{college.name}</legend>
            <div className="mt-2 grid grid-cols-2 gap-3">
              {college.campus_locations.map((l) => (
                <label key={l.id} className="cursor-pointer">
                  <input
                    type="radio"
                    name="location"
                    value={l.id}
                    required
                    defaultChecked={l.id === profile?.location_id}
                    className="peer sr-only"
                  />
                  <span className="flex min-h-14 items-center justify-center rounded-xl border-2 border-gray-200 bg-white p-3 text-center font-bold peer-checked:border-brand peer-checked:bg-orange-50 peer-checked:text-brand-dark peer-focus-visible:ring-2 peer-focus-visible:ring-brand/50">
                    {l.name}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}

        <button className="mt-5 w-full rounded-xl bg-brand-dark p-3.5 text-lg font-extrabold text-white">Save location</button>
        {status === "saved" && <p role="status" className="mt-3 font-bold text-green-700">Saved! Your cafes are ready.</p>}
        {status === "error" && <p role="alert" className="mt-3 font-bold text-red-600">Could not save. Try again.</p>}
      </form>

      <section className="mt-8 overflow-hidden rounded-2xl border border-gray-200">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="flex items-center justify-between border-b border-gray-200 p-4 font-bold last:border-b-0">
            {l.label}
            <span aria-hidden="true" className="text-gray-400">{"\u203A"}</span>
          </Link>
        ))}
      </section>

      <form action={logout}>
        <button className="mt-6 w-full rounded-xl border border-gray-300 py-3 font-bold">Log out</button>
      </form>
    </main>
  );
}
