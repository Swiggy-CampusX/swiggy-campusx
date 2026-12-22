import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { logout } from "../../(auth)/login/actions";
import { cancelOrder, rateFood } from "./actions";
import AutoRefresh from "./refresh";

type Order = {
  id: string; status: string; fulfilment: string; total: number;
  scheduled_for: string | null; reject_reason: string | null;
  outlets: { name: string } | null;
  order_items: { food_item_id: string | null; name: string; quantity: number }[];
};

export const metadata = { title: "Orders" };

export default async function OrdersPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data, error } = await supabase
    .from("orders")
    .select("id, status, fulfilment, total, scheduled_for, reject_reason, outlets(name), order_items(food_item_id, name, quantity)")
    .eq("student_id", user.id)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  const orders = (data ?? []) as unknown as Order[];

  const { data: coins } = await supabase.from("coin_transactions").select("coins");
  const { data: reviews } = await supabase
    .from("food_reviews").select("food_item_id").eq("student_id", user.id);
  const rated = new Set((reviews ?? []).map((r: { food_item_id: string }) => r.food_item_id));
  const balance = (coins ?? []).reduce((sum: number, row: { coins: number }) => sum + row.coins, 0);

  return (
    <main className="mx-auto w-full max-w-xl md:max-w-4xl px-4 pb-10">
      <AutoRefresh />
      <div className="flex justify-between pt-4"><Link href="/" className="underline">All cafes</Link><Link href="/rewards" className="underline">Rewards</Link></div>
      <h1 className="mt-3 rounded-3xl bg-orange-600 p-5 text-3xl font-extrabold text-white">My orders</h1>
      <p className="mt-3 rounded-2xl bg-orange-500/15 p-4 text-lg font-bold">
        SVIGITY Coins: {balance}
      </p>

      {orders.length === 0 && <p className="mt-6">No orders yet.</p>}

      {orders.map((order) => {
        const steps = order.fulfilment === "delivery"
          ? ["placed", "accepted", "preparing", "ready", "picked_up", "out_for_delivery", "delivered"]
          : ["placed", "accepted", "preparing", "ready", "collected"];
        const current = steps.indexOf(order.status);
        return (
          <div key={order.id} className="mt-4 rounded-2xl border border-gray-500/30 p-4">
            <p className="font-bold">{order.outlets?.name} · ₹{order.total}</p>
            <p className="text-sm opacity-70">
              #{order.id.slice(0, 6)} · {order.fulfilment}
              {order.scheduled_for &&
                ` · for ${new Date(order.scheduled_for).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}`}
            </p>
            <ul className="mt-2">
              {order.order_items.map((item) => (
                <li key={item.name}>{item.quantity} x {item.name}</li>
              ))}
            </ul>
            {current === -1 ? (
              <p className="mt-2 font-bold text-red-500">
                {order.status} {order.reject_reason}
              </p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2 text-sm">
                {steps.map((step, i) => (
                  <span key={step} className={`rounded-full border px-3 py-1 ${i <= current ? "border-orange-500 bg-orange-500 text-white" : "opacity-50"}`}>
                    {step.replaceAll("_", " ")}
                  </span>
                ))}
              </div>
            )}
            {["collected", "delivered"].includes(order.status) &&
              order.order_items.map((item) => item.food_item_id && (
                <details key={item.food_item_id} className="mt-3">
                  <summary className="cursor-pointer text-orange-500">
                    {rated.has(item.food_item_id) ? "Edit rating" : "Rate"}: {item.name}
                  </summary>
                  <form action={rateFood} className="mt-2 flex flex-col gap-2">
                    <input type="hidden" name="item" value={item.food_item_id} />
                    {[["taste", "Taste"], ["quality", "Quality"], ["quantity", "Quantity"], ["value", "Value for money"]].map(([key, label]) => (
                      <label key={key} className="flex justify-between">
                        {label}
                        <select name={key} required defaultValue="" className="rounded border bg-white p-1 text-black">
                          <option value="" disabled>Score</option>
                          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}</option>)}
                        </select>
                      </label>
                    ))}
                    <input name="comment" maxLength={300} placeholder="Comment (optional)" className="rounded border p-2" />
                    <button className="rounded-xl bg-orange-600 p-2 font-bold text-white">Save rating</button>
                  </form>
                </details>
              ))}
            {order.status === "placed" && (
              <form action={cancelOrder}>
                <input type="hidden" name="id" value={order.id} />
                <button className="mt-3 underline">Cancel order</button>
              </form>
            )}
          </div>
        );
      })}

      <form action={logout}>
        <button className="mt-6 underline">Log out</button>
      </form>
    </main>
  );
}
