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
    .from("outlets").select("name, college_id").eq("id", id).maybeSingle();
  if (!outlet) notFound();

  const { data: allItems } = await supabase.from("food_items").select("category").eq("outlet_id", id).order("category");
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

  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = user
    ? await supabase.from("profiles").select("location_id").eq("id", user.id).maybeSingle()
    : { data: null };
  const defaultLocationId = profile?.location_id ?? undefined;

  const stats = await getStats();
  const badges: Record<string, string> = {};
  for (const s of stats) {
    badges[s.food_item_id] = [
      s.rating_count > 0 && `★ ${s.rating} (${s.rating_count})`,
      "🔥".repeat(flames(s, stats)),
      s.repeat_buyers > 0 && "Most Reordered",
    ].filter(Boolean).join(" · ");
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

  return (
    <main className="mx-auto w-full max-w-xl md:max-w-3xl p-4">
      <div className="flex justify-between">
        <Link href="/" className="underline">← All cafes</Link>
        <Link href="/orders" className="underline">My orders</Link>
      </div>
      <h1 className="mt-3 rounded-3xl bg-orange-600 p-5 text-3xl font-extrabold text-white">{outlet.name}</h1>

      <Form action={`/outlet/${id}`} scroll={false} className="mt-3 flex flex-wrap items-center gap-3">
        <input name="q" defaultValue={q} placeholder="Search dishes"
          className="min-w-0 flex-1 rounded border p-2" />
        <select name="category" defaultValue={category} className="rounded border bg-white p-2 text-black">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select name="veg" defaultValue={veg ?? ""} className="rounded border bg-white p-2 text-black">
          <option value="">Veg and non-veg</option>
          <option value="veg">Veg only</option>
          <option value="nonveg">Non-veg only</option>
        </select>
        <label><input type="checkbox" name="now" value="1" defaultChecked={!!now} /> Available now</label>
        <button className="rounded bg-orange-500 px-4 py-2 text-white">Apply</button>
      </Form>

      {suggestions.length > 0 && (
        <section className="mt-5 rounded-2xl border border-orange-500 p-4">
          <h2 className="font-bold">People who eat {items[0].name} also like</h2>
          {suggestions.map((d) => (
            <Link key={d.food_item_id} href={`/outlet/${d.outlet_id}?q=${encodeURIComponent(d.name)}`}
              className="mt-2 flex justify-between gap-3">
              <span>
                {d.name}
                <span className="block text-sm opacity-70">
                  {d.outlet_name} · {d.source === "co-buyers" ? "ordered together by students" : "similar dish"}
                </span>
              </span>
              <span>₹{d.price}</span>
            </Link>
          ))}
        </section>
      )}

      <Menu key={id} outletId={id} items={items} locations={locations ?? []} badges={badges} defaultLocationId={defaultLocationId} />
    </main>
  );
}
