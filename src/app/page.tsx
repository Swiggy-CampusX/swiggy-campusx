import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { flames, getStats } from "@/lib/stats";
import Cafes, { type CafeLocation } from "@/components/student/Cafes";

type Row = {
  id: string;
  name: string;
  outlets: { id: string; name: string; food_items: { availability: string }[] }[];
};

export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data, error } = await supabase
    .from("campus_locations")
    .select("id, name, outlets(id, name, food_items(availability))")
    .order("name", { ascending: false });
  if (error) throw new Error(error.message);
  const rows = (data ?? []) as unknown as Row[];

  const locations: CafeLocation[] = rows
    .map((l) => ({
      id: l.id,
      name: l.name,
      outlets: l.outlets.map((o) => ({
        id: o.id,
        name: o.name,
        total: o.food_items.length,
        open: o.food_items.filter((f) => !["out_of_stock", "unavailable"].includes(f.availability)).length,
      })),
    }))
    .filter((l) => l.outlets.length > 0);

  const { data: profile } = user
    ? await supabase.from("profiles").select("location_id").eq("id", user.id).maybeSingle()
    : { data: null };
  const myLocation = rows.find((r) => r.id === profile?.location_id)?.name;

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

  return (
    <main className="mx-auto w-full max-w-xl px-4 pb-6 pt-4 md:max-w-4xl">
      <div className="flex items-center justify-between">
        <Link href={user ? "/profile" : "/login"} className="flex min-w-0 items-center gap-2">
          <svg viewBox="0 0 24 24" className="h-7 w-7 shrink-0 text-brand" fill="currentColor" aria-hidden="true">
            <path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
          </svg>
          <span className="min-w-0">
            <span className="block text-xs font-medium text-gray-500">
              {myLocation ? "Delivering to" : "VIT Bhopal"}
            </span>
            <span className="block truncate text-lg font-extrabold leading-tight">
              {myLocation ?? (user ? "Choose your location" : "Log in to order")}
            </span>
          </span>
        </Link>
        <Link
          href={user ? "/profile" : "/login"}
          aria-label={user ? "Profile" : "Log in"}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" />
          </svg>
        </Link>
      </div>

      <Cafes locations={locations}>
        <p className="mt-5 text-sm font-medium text-gray-600">Every Cafe. Every Craving. Every Campus.</p>

        {highlights.map((group) => group.dishes.length > 0 && (
          <section key={group.title} className="mt-6">
            <h2 className="text-xl font-extrabold">{group.title}</h2>
            <p className="text-sm text-gray-500">Based on prototype test orders</p>
            <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
              {group.dishes.map((dish) => (
                <Link
                  key={dish.food_item_id}
                  href={`/outlet/${dish.outlet_id}?q=${encodeURIComponent(dish.name)}`}
                  className="flex w-44 shrink-0 flex-col justify-between gap-3 rounded-2xl border border-gray-200 p-4"
                >
                  <span className="font-bold leading-snug">{dish.name}</span>
                  <span className="text-sm">
                    {"\u{1F525}".repeat(flames(dish, stats))}
                    <span className="block text-xs text-gray-500">{outletNames.get(dish.outlet_id)}</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </Cafes>
    </main>
  );
}