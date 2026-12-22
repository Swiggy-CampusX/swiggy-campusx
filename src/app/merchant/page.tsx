import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { logout } from "../(auth)/login/actions";
import { updateStock } from "./actions";
import Orders from "./orders";

export default async function MerchantPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "merchant") redirect("/");

  const { data: outlet } = await supabase
    .from("outlets").select("id, name").eq("owner_id", user.id).maybeSingle();

  const { data: items } = outlet
    ? await supabase
        .from("food_items")
        .select("id, name, price, availability, is_sample")
        .eq("outlet_id", outlet.id)
        .order("name")
    : { data: [] };

  return (
    <main className="mx-auto max-w-xl p-4 md:max-w-4xl">
      <h1 className="text-2xl font-bold">{outlet?.name ?? "No outlet assigned"}</h1>

      {outlet && <Orders outletId={outlet.id} />}

      <h2 className="mt-6 text-xl font-bold">Menu and stock</h2>
      {items?.map((item) => (
        <form key={item.id} action={updateStock} className="mt-4 rounded border p-3">
          <p className="font-medium">
            {item.name} · ₹{item.price} {item.is_sample && "(Sample data)"}
          </p>
          <input type="hidden" name="id" value={item.id} />
          <select
            key={item.availability}
            name="availability"
            defaultValue={item.availability}
            className="mt-2 rounded border bg-white p-2 text-black"
          >
            <option value="available">Available</option>
            <option value="limited">Limited Stock</option>
            <option value="almost_sold_out">Almost Sold Out</option>
            <option value="out_of_stock">Out of Stock</option>
            <option value="unavailable">Temporarily Unavailable</option>
          </select>
          <button className="ml-2 rounded bg-orange-500 px-3 py-2 text-white">
            Save
          </button>
        </form>
      ))}

      <form action={logout}>
        <button className="mt-6 underline">Log out</button>
      </form>
    </main>
  );
}