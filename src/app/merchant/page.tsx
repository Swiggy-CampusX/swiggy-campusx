import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { logout } from "../(auth)/login/actions";
import { updateStock } from "./actions";
import Orders from "./orders";
import AutoRefresh from "../(student)/orders/refresh";

export const metadata = { title: "Merchant" };

const rupee = "\u20B9";

const labels: Record<string, string> = {
  available: "Available",
  limited: "Limited stock",
  almost_sold_out: "Almost sold out",
  out_of_stock: "Out of stock",
  unavailable: "Temporarily unavailable",
};

const dot: Record<string, string> = {
  available: "bg-green-600",
  limited: "bg-amber-500",
  almost_sold_out: "bg-orange-500",
  out_of_stock: "bg-red-600",
  unavailable: "bg-red-600",
};

type Item = {
  id: string; name: string; category: string | null; is_veg: boolean;
  price: number; availability: string; is_sample: boolean;
};

function Mark({ veg }: { veg: boolean }) {
  const c = veg ? "#0f8a3c" : "#b3261e";
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4 shrink-0" role="img" aria-label={veg ? "Vegetarian" : "Non-vegetarian"}>
      <rect x="1" y="1" width="14" height="14" rx="2" fill="none" stroke={c} strokeWidth="1.5" />
      {veg ? <circle cx="8" cy="8" r="3.5" fill={c} /> : <path d="M8 4.5 12 11.5H4Z" fill={c} />}
    </svg>
  );
}

export default async function MerchantPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "merchant") redirect("/");

  const { data: outlet } = await supabase
    .from("outlets").select("id, name").eq("owner_id", user.id).maybeSingle();

  const { data } = outlet
    ? await supabase
        .from("food_items")
        .select("id, name, category, is_veg, price, availability, is_sample")
        .eq("outlet_id", outlet.id)
        .order("category")
        .order("name")
    : { data: [] };
  const items = (data ?? []) as Item[];
  const open = items.filter((i) => !["out_of_stock", "unavailable"].includes(i.availability)).length;

  return (
    <main className="mx-auto w-full max-w-xl px-4 pb-10 pt-4 md:max-w-4xl">
      <AutoRefresh />

      <header className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wide text-brand-dark">Merchant dashboard</p>
          <h1 className="truncate text-2xl font-extrabold leading-tight">
            {outlet?.name ?? "No outlet assigned"}
          </h1>
        </div>
        <form action={logout}>
          <button className="rounded-full border border-gray-300 px-4 py-1.5 text-sm font-bold">Log out</button>
        </form>
      </header>

      {!outlet && (
        <p className="mt-6 rounded-2xl bg-orange-50 p-4 font-semibold">
          This account is not linked to a cafe yet. Ask the admin to assign an outlet to your profile.
        </p>
      )}

      {outlet && (
        <>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-orange-50 p-4">
              <p className="text-sm font-semibold text-gray-600">Dishes available now</p>
              <p className="mt-1 text-3xl font-extrabold text-brand-dark">
                {open}<span className="text-lg text-gray-500"> / {items.length}</span>
              </p>
            </div>
            <div className="rounded-2xl bg-surface p-4">
              <p className="text-sm font-semibold text-gray-600">Orders refresh</p>
              <p className="mt-1 text-lg font-extrabold">Every 5 seconds</p>
            </div>
          </div>

          <Orders outletId={outlet.id} />
        </>
      )}

      {outlet && (
        <section className="mt-10">
          <h2 className="text-xl font-extrabold">Menu and stock</h2>
          <p className="text-sm text-gray-600">
            Change a dish to Out of stock and students cannot order it.
          </p>

          {items.length === 0 && <p className="mt-4 text-gray-600">No dishes on your menu yet.</p>}

          {items.map((item, index) => (
            <div key={item.id}>
              {item.category !== items[index - 1]?.category && (
                <h3 className="mt-6 text-lg font-extrabold">{item.category ?? "Menu"}</h3>
              )}
              <form action={updateStock} className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 py-4">
                <input type="hidden" name="id" value={item.id} />
                <div className="min-w-0">
                  <Mark veg={item.is_veg} />
                  <p className="mt-1 font-extrabold leading-snug">{item.name}</p>
                  <p className="font-bold">{rupee}{item.price}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs font-bold text-gray-600">
                    <span className={`h-2 w-2 rounded-full ${dot[item.availability]}`} />
                    Now: {labels[item.availability]}
                  </p>
                  {item.is_sample && <p className="mt-0.5 text-xs text-gray-500">Sample data</p>}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <select
                    key={item.availability}
                    name="availability"
                    defaultValue={item.availability}
                    aria-label={`Availability of ${item.name}`}
                    className="rounded-xl border border-gray-300 bg-white p-2.5 text-sm font-semibold"
                  >
                    {Object.entries(labels).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                  <button className="rounded-xl bg-brand-dark px-4 py-2.5 font-extrabold text-white">Save</button>
                </div>
              </form>
            </div>
          ))}
        </section>
      )}
    </main>
  );
}