import Form from "next/form";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Menu from "./menu";
import { flames, getStats } from "@/lib/stats";

export default async function OutletPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ q?: string; veg?: string; now?: string; category?: string }>;
}) {
  const { id } = await params;
  const { q = "", veg, now, category = "" } = await searchParams;

  const supabase = await createClient();
  const { data: outlet } = await supabase
    .from("outlets").select("name, college_id, location_id").eq("id", id).maybeSingle();
  if (!outlet) notFound();

  const { data: allItems } = await supabase.from("food_items").select("category").eq("outlet_id", id).order("category");
  const total = allItems?.length ?? 0;
  const categories = [...new Set((allItems ?? []).map((i) => i.category).filter(Boolean))];

  let query = supabase
    .from("food_items")
    .select("id, name, category, is_veg, price, availability, is_sample")
    .eq("outlet_id", id)
    .order("category")
    .order("name");
  if (q) query = query.ilike("name", `%${q}%`);
  if (veg === "veg") query = query.eq("is_veg", true);
  if (veg === "nonveg") query = query.eq("is_veg", false);
  if (category) query = query.eq("category", category);
  if (now) query = query.not("availability", "in", "(out_of_stock,unavailable)");

  const { data: items, error } = await query;
  if (error) throw new Error(error.message);

  const { data: locations } = await supabase
    .from("campus_locations").select("id, name")
    .eq("college_id", outlet.college_id).order("name");
  const locationName = (locations ?? []).find((l) => l.id === outlet.location_id)?.name;

  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = user
    ? await supabase.from("profiles").select("location_id").eq("id", user.id).maybeSingle()
    : { data: null };
  const defaultLocationId = profile?.location_id ?? undefined;

  const stats = await getStats();
  const badges: Record<string, string> = {};
  for (const s of stats) {
    badges[s.food_item_id] = [
      s.rating_count > 0 && `\u2605 ${s.rating} (${s.rating_count})`,
      "\u{1F525}".repeat(flames(s, stats)),
      s.repeat_buyers > 0 && "Most Reordered",
    ].filter(Boolean).join(" \u00B7 ");
  }

  // "People also like": shown when the student searched and found a dish
  type Suggestion = {
    food_item_id: string; outlet_id: string; outlet_name: string;
    name: string; price: number; source: string;
  };
  const { data: suggestionData } = q && items.length > 0
    ? await supabase.rpc("also_liked", { p_item: items[0].id, p_limit: 4 })
    : { data: [] };
  const suggestions = (suggestionData ?? []) as Suggestion[];

  // Links for the filter chips keep the other filters in place
  const current: Record<string, string | undefined> = { q, veg, now, category };
  const link = (change: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...current, ...change })) if (v) params.set(k, v);
    const s = params.toString();
    return s ? `/outlet/${id}?${s}` : `/outlet/${id}`;
  };
  const chip = (active: boolean) =>
    `shrink-0 flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-bold ${
      active ? "border-brand bg-orange-50 text-brand-dark" : "border-gray-300 bg-white text-gray-700"
    }`;

  return (
    <main className="mx-auto w-full max-w-xl px-4 pt-4 md:max-w-4xl">
      <div className="flex items-center gap-3">
        <Link href="/" aria-label="Back to cafes" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 5 8 12l7 7" />
          </svg>
        </Link>
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-extrabold leading-tight">{outlet.name}</h1>
          <p className="text-sm text-gray-600">
            {locationName ? `${locationName}, ` : ""}{total} dishes on the menu
          </p>
        </div>
      </div>

      <div className="sticky top-0 z-30 md:top-16 -mx-4 mt-3 bg-white px-4 pb-3 pt-2">
        <Form action={`/outlet/${id}`} scroll={false} className="relative">
          <svg viewBox="0 0 24 24" className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
          </svg>
          <input name="q" defaultValue={q} placeholder={`Search in ${outlet.name}`} aria-label="Search dishes"
            className="w-full rounded-xl bg-surface py-3 pl-12 pr-4 font-medium outline-none placeholder:text-gray-500 focus:ring-2 focus:ring-brand/40" />
          {veg && <input type="hidden" name="veg" value={veg} />}
          {now && <input type="hidden" name="now" value={now} />}
          {category && <input type="hidden" name="category" value={category} />}
        </Form>

        <div className="mt-3 flex gap-2 overflow-x-auto [scrollbar-width:none]">
          <Link scroll={false} href={link({ veg: veg === "veg" ? undefined : "veg" })} className={chip(veg === "veg")}>
            <span className="h-2.5 w-2.5 rounded-full bg-green-600" />Veg
          </Link>
          <Link scroll={false} href={link({ veg: veg === "nonveg" ? undefined : "nonveg" })} className={chip(veg === "nonveg")}>
            <span className="h-2.5 w-2.5 rounded-full bg-red-600" />Non-veg
          </Link>
          <Link scroll={false} href={link({ now: now ? undefined : "1" })} className={chip(!!now)}>
            Available now
          </Link>
        </div>

        {categories.length > 1 && (
          <div className="mt-2 flex gap-2 overflow-x-auto [scrollbar-width:none]">
            <Link scroll={false} href={link({ category: undefined })} className={chip(!category)}>All</Link>
            {categories.map((c) => (
              <Link scroll={false} key={c} href={link({ category: c })} className={chip(category === c)}>{c}</Link>
            ))}
          </div>
        )}
      </div>

      {suggestions.length > 0 && (
        <section className="mt-3 rounded-2xl border border-gray-200 bg-orange-50 p-4">
          <h2 className="font-extrabold">People who eat {items[0].name} also like</h2>
          {suggestions.map((d) => (
            <Link key={d.food_item_id} href={`/outlet/${d.outlet_id}?q=${encodeURIComponent(d.name)}`}
              className="mt-2 flex justify-between gap-3">
              <span className="font-semibold">
                {d.name}
                <span className="block text-sm font-normal text-gray-600">
                  {d.outlet_name} {"\u00B7"} {d.source === "co-buyers" ? "ordered together by students" : "similar dish"}
                </span>
              </span>
              <span className="font-bold">{"\u20B9"}{d.price}</span>
            </Link>
          ))}
        </section>
      )}

      <Menu key={id} outletId={id} items={items} locations={locations ?? []} badges={badges} defaultLocationId={defaultLocationId} />
    </main>
  );
}