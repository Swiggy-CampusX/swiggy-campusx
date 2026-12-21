import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { logout } from "../../(auth)/login/actions";
import { cancelOrder } from "./actions";
import AutoRefresh from "./refresh";

type Order = {
  id: string; status: string; fulfilment: string; total: number;
  scheduled_for: string | null; reject_reason: string | null;
  outlets: { name: string } | null;
  order_items: { name: string; quantity: number }[];
};

export default async function OrdersPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data, error } = await supabase
    .from("orders")
    .select("id, status, fulfilment, total, scheduled_for, reject_reason, outlets(name), order_items(name, quantity)")
    .eq("student_id", user.id)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  const orders = (data ?? []) as unknown as Order[];

  const { data: coins } = await supabase.from("coin_transactions").select("coins");
  const balance = (coins ?? []).reduce((sum: number, row: { coins: number }) => sum + row.coins, 0);

  return (
    <main className="mx-auto w-full max-w-xl p-4">
      <AutoRefresh />
      <Link href="/" className="underline">← All cafes</Link>
      <h1 className="mt-2 text-2xl font-bold">My orders</h1>
      <p className="mt-3 rounded-xl bg-orange-500 p-4 text-lg font-bold text-white">
        SVIGITY Coins: {balance}
      </p>

      {orders.length === 0 && <p className="mt-6">No orders yet.</p>}

      {orders.map((order) => {
        const steps = order.fulfilment === "delivery"
          ? ["placed", "accepted", "preparing", "ready", "picked_up", "out_for_delivery", "delivered"]
          : ["placed", "accepted", "preparing", "ready", "collected"];
        const current = steps.indexOf(order.status);
        return (
          <div key={order.id} className="mt-4 rounded-xl border p-4">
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
