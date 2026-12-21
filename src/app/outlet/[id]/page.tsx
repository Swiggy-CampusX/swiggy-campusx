import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const labels: Record<string, string> = {
  available: "Available",
  limited: "Limited Stock",
  almost_sold_out: "Almost Sold Out",
  out_of_stock: "Out of Stock",
  unavailable: "Temporarily Unavailable",
};

export default async function OutletPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ q?: string; veg?: string; now?: string }>;
}) {
  const { id } = await params;
  const { q = "", veg, now } = await searchParams;

  const supabase = await createClient();
  const { data: outlet } = await supabase
    .from("outlets").select("name").eq("id", id).maybeSingle();
  if (!outlet) notFound();

  let query = supabase
    .from("food_items")
    .select("id, name, category, is_veg, price, availability, is_sample")
    .eq("outlet_id", id)
    .order("category")
    .order("name");
  if (q) query = query.ilike("name", `%${q}%`);
  if (veg) query = query.eq("is_veg", true);
  if (now) query = query.not("availability", "in", "(out_of_stock,unavailable)");

  const { data: items, error } = await query;
  if (error) throw new Error(error.message);

  return (
    <main className="mx-auto w-full max-w-xl p-4">
      <Link href="/" className="underline">← All cafes</Link>
      <h1 className="mt-2 text-2xl font-bold">{outlet.name}</h1>

      <form className="mt-3 flex flex-wrap items-center gap-3">
        <input name="q" defaultValue={q} placeholder="Search dishes"
          className="min-w-0 flex-1 rounded border p-2" />
        <label><input type="checkbox" name="veg" value="1" defaultChecked={!!veg} /> Veg only</label>
        <label><input type="checkbox" name="now" value="1" defaultChecked={!!now} /> Available now</label>
        <button className="rounded bg-orange-500 px-4 py-2 text-white">Apply</button>
      </form>

      {items.length === 0 && <p className="mt-6">No dishes found.</p>}

      {items.map((item, index) => (
        <div key={item.id}>
          {item.category !== items[index - 1]?.category && (
            <h2 className="mt-6 text-lg font-bold">{item.category}</h2>
          )}
          <div className="mt-2 flex justify-between gap-3 rounded-xl border p-3">
            <div>
              <p className="font-medium">
                <span className={item.is_veg ? "text-green-500" : "text-red-500"}>● </span>
                {item.name}
              </p>
              <p className="text-sm opacity-70">
                {labels[item.availability]}
                {item.is_sample && " · Sample data"}
              </p>
            </div>
            <p className="font-medium">₹{item.price}</p>
          </div>
        </div>
      ))}
    </main>
  );
}
