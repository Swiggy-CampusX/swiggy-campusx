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
      title: "Trending on campus",
      dishes: stats.filter((s) => s.recent_orders > 0)
        .sort((a, b) => b.hype_score - a.hype_score).slice(0, 5),
    },
    {
      title: "Most reordered",
      dishes: stats.filter((s) => s.repeat_buyers > 0)
        .sort((a, b) => b.repeat_buyers - a.repeat_buyers).slice(0, 5),
    },
  ];
  const pill = "rounded-full bg-white/20 px-4 py-2 text-sm font-medium";

  return (
    <main className="mx-auto w-full max-w-xl pb-10 md:max-w-5xl">
      <header className="rounded-b-3xl bg-orange-600 p-5 text-white md:mt-4 md:rounded-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight">Swiggy CampusX</h1>
        <p className="mt-1">Skip the queue at VIT Bhopal</p>
        <nav className="mt-4 flex gap-2">
          {user ? (
            <>
              <Link href="/orders" className={pill}>My orders</Link>
              <Link href="/rewards" className={pill}>Rewards</Link>
              <Link href="/profile" className={pill}>My location</Link>
            </>
          ) : (
            <Link href="/login" className={pill}>Log in</Link>
          )}
        </nav>
      </header>

      {highlights.map((group) => group.dishes.length > 0 && (
        <section key={group.title} className="mt-6 px-4">
          <h2 className="text-xl font-bold">{group.title}</h2>
          <p className="text-sm opacity-70">Based on prototype test orders</p>
          <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
            {group.dishes.map((dish) => (
              <Link key={dish.food_item_id} href={`/outlet/${dish.outlet_id}?q=${encodeURIComponent(dish.name)}`}
                className="flex w-44 shrink-0 flex-col justify-between gap-3 rounded-2xl bg-orange-500/15 p-4">
                <span className="font-semibold">{dish.name}</span>
                <span className="text-sm">
                  {"\u{1F525}".repeat(flames(dish, stats))}
                  <span className="block opacity-70">{outletNames.get(dish.outlet_id)}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      ))}

      {locations.map((location) => (
        <section key={location.name} className="mt-6 px-4 md:grid md:grid-cols-2 md:gap-x-8">
          <h2 className="text-xl font-bold md:col-span-2">{location.name}</h2>
          {location.outlets.map((outlet) => (
            <Link key={outlet.id} href={`/outlet/${outlet.id}`}
              className="flex items-center gap-4 border-b border-gray-500/30 py-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-600 text-xl font-bold text-white">
                {outlet.name[0]}
              </span>
              <span className="flex-1 text-lg font-medium">{outlet.name}</span>
              <span className="text-sm text-orange-500">View menu</span>
            </Link>
          ))}
        </section>
      ))}
    </main>
  );
}