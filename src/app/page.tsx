import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { flames, getStats } from "@/lib/stats";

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

  const stats = await getStats();
  const outletNames = new Map(
    locations.flatMap((l) => l.outlets.map((o) => [o.id, `${o.name}, ${l.name}`] as const))
  );
  const highlights = [
    {
      title: "Trending on Campus",
      dishes: stats.filter((s) => s.recent_orders > 0)
        .sort((a, b) => b.hype_score - a.hype_score).slice(0, 5),
    },
    {
      title: "Most Reordered",
      dishes: stats.filter((s) => s.repeat_buyers > 0)
        .sort((a, b) => b.repeat_buyers - a.repeat_buyers).slice(0, 5),
    },
  ];

  return (
    <main className="mx-auto w-full max-w-xl p-4">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-orange-500">Swiggy CampusX</h1>
        {user ? (
          <div className="flex gap-4"><Link href="/profile" className="underline">My location</Link><Link href="/orders" className="underline">My orders</Link></div>
        ) : (
          <Link href="/login" className="underline">Log in</Link>
        )}
      </header>
      <p className="mt-1 opacity-70">Every Cafe. Every Craving. Every Campus. · VIT Bhopal</p>

      {highlights.map((group) => group.dishes.length > 0 && (
        <section key={group.title} className="mt-6">
          <h2 className="text-lg font-bold">{group.title}</h2>
          <p className="text-sm opacity-70">Based on prototype test orders</p>
          {group.dishes.map((dish) => (
            <Link key={dish.food_item_id} href={`/outlet/${dish.outlet_id}?q=${encodeURIComponent(dish.name)}`}
              className="mt-2 flex justify-between gap-3 rounded-xl border p-3">
              <span>{dish.name}<span className="block text-sm opacity-70">{outletNames.get(dish.outlet_id)}</span></span>
              <span>{"🔥".repeat(flames(dish, stats))}</span>
            </Link>
          ))}
        </section>
      ))}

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
