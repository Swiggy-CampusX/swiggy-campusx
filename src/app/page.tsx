import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

type Location = { name: string; outlets: { id: string; name: string }[] };

export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data, error } = await supabase
    .from("campus_locations")
    .select("name, outlets(id, name)")
    .order("name", { ascending: false });
  if (error) throw new Error(error.message);
  const locations = ((data ?? []) as Location[]).filter((l) => l.outlets.length > 0);

  return (
    <main className="mx-auto w-full max-w-xl p-4">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-orange-500">Swiggy CampusX</h1>
        {user ? (
          <Link href="/orders" className="underline">My orders</Link>
        ) : (
          <Link href="/login" className="underline">Log in</Link>
        )}
      </header>
      <p className="mt-1 opacity-70">Every Cafe. Every Craving. Every Campus. · VIT Bhopal</p>

      {locations.map((location) => (
        <section key={location.name} className="mt-6">
          <h2 className="text-lg font-bold">{location.name}</h2>
          {location.outlets.map((outlet) => (
            <Link
              key={outlet.id}
              href={`/outlet/${outlet.id}`}
              className="mt-2 block rounded-xl border p-4 font-medium hover:border-orange-500"
            >
              {outlet.name} →
            </Link>
          ))}
        </section>
      ))}
    </main>
  );
}
