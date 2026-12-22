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

const rupee = "\u20B9";
const ended = ["collected", "delivered", "rejected", "cancelled"];

const stepLabel: Record<string, string> = {
  placed: "Order placed",
  accepted: "Accepted by the cafe",
  preparing: "Being prepared",
  ready: "Ready",
  collected: "Collected",
  picked_up: "Picked up",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
};

function headline(order: Order) {
  switch (order.status) {
    case "placed": return "Order placed. Waiting for the cafe to accept.";
    case "accepted": return "The cafe accepted your order.";
    case "preparing": return "Your order is being prepared.";
    case "ready": return order.fulfilment === "delivery" ? "Your order is ready." : "Your order is ready. Collect it from the cafe.";
    case "collected": return "Collected. Enjoy your meal!";
    case "picked_up": return "Your order has been picked up for delivery.";
    case "out_for_delivery": return "Your order is out for delivery.";
    case "delivered": return "Delivered. Enjoy your meal!";
    case "rejected": return "The cafe could not accept this order.";
    case "cancelled": return "You cancelled this order.";
    default: return order.status;
  }
}

function Check() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12 5 5 9-10" />
    </svg>
  );
}

function OrderCard({ order, rated }: { order: Order; rated: Set<string> }) {
  const steps = order.fulfilment === "delivery"
    ? ["placed", "accepted", "preparing", "ready", "picked_up", "out_for_delivery", "delivered"]
    : ["placed", "accepted", "preparing", "ready", "collected"];
  const current = steps.indexOf(order.status);
  const active = !ended.includes(order.status);
  const finished = current === steps.length - 1;
  const bad = order.status === "rejected" || order.status === "cancelled";
  const colour = bad ? "text-red-600" : finished ? "text-green-700" : "text-brand-dark";

  return (
    <div className="mt-4 rounded-2xl border border-gray-200 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-lg font-extrabold">{order.outlets?.name}</p>
          <p className="text-xs text-gray-500">
            #{order.id.slice(0, 6)} {"\u00B7"} {order.fulfilment === "delivery" ? "Delivery" : "Pickup"}
            {order.scheduled_for &&
              ` \u00B7 for ${new Date(order.scheduled_for).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}`}
          </p>
        </div>
        <p className="font-extrabold">{rupee}{order.total}</p>
      </div>

      <p className={`mt-3 font-bold ${colour}`}>
        {headline(order)}
        {order.status === "rejected" && order.reject_reason ? ` ${order.reject_reason}` : ""}
      </p>

      {active && current !== -1 && (
        <ol className="mt-4">
          {steps.map((step, i) => {
            const isDone = i < current;
            const isNow = i === current;
            const last = i === steps.length - 1;
            return (
              <li key={step} className="relative flex gap-3 pb-4 last:pb-0">
                {!last && (
                  <span className={`absolute left-[11px] top-6 h-full w-0.5 ${isDone ? "bg-green-600" : "bg-gray-200"}`} />
                )}
                <span
                  className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                    isDone ? "bg-green-600 text-white" : isNow ? "bg-brand-dark text-white ring-4 ring-orange-100" : "bg-gray-200"
                  }`}
                >
                  {isDone && <Check />}
                </span>
                <span className={`text-sm ${isNow ? "font-extrabold" : isDone ? "font-semibold text-gray-700" : "text-gray-400"}`}>
                  {stepLabel[step]}
                </span>
              </li>
            );
          })}
        </ol>
      )}

      <ul className="mt-4 border-t border-gray-200 pt-3 text-sm">
        {order.order_items.map((item) => (
          <li key={item.name} className="flex justify-between py-0.5">
            <span>{item.name}</span>
            <span className="text-gray-600">x {item.quantity}</span>
          </li>
        ))}
      </ul>

      {["collected", "delivered"].includes(order.status) &&
        order.order_items.map((item) => item.food_item_id && (
          <details key={item.food_item_id} className="mt-3 rounded-xl bg-surface p-3">
            <summary className="cursor-pointer font-bold text-brand-dark">
              {rated.has(item.food_item_id) ? "Edit your rating" : "Rate"}: {item.name}
            </summary>
            <form action={rateFood} className="mt-3 flex flex-col gap-2">
              <input type="hidden" name="item" value={item.food_item_id} />
              {[["taste", "Taste"], ["quality", "Quality"], ["quantity", "Quantity"], ["value", "Value for money"]].map(([key, label]) => (
                <label key={key} className="flex items-center justify-between text-sm font-semibold">
                  {label}
                  <select name={key} required defaultValue="" className="rounded-lg border border-gray-300 bg-white p-1.5">
                    <option value="" disabled>Score</option>
                    {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                </label>
              ))}
              <input name="comment" maxLength={300} placeholder="Comment (optional)" className="rounded-lg border border-gray-300 bg-white p-2 text-sm" />
              <button className="rounded-xl bg-brand-dark py-2 font-extrabold text-white">Save rating</button>
            </form>
          </details>
        ))}

      {order.status === "placed" && (
        <form action={cancelOrder} className="mt-3">
          <input type="hidden" name="id" value={order.id} />
          <button className="w-full rounded-xl border border-red-600 py-2 font-bold text-red-600">Cancel order</button>
        </form>
      )}
    </div>
  );
}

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

  const inProgress = orders.filter((o) => !ended.includes(o.status));
  const past = orders.filter((o) => ended.includes(o.status));

  return (
    <main className="mx-auto w-full max-w-xl px-4 pb-10 pt-4 md:max-w-4xl">
      <AutoRefresh />
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">Your orders</h1>
        <Link href="/rewards" className="rounded-full bg-orange-50 px-4 py-1.5 text-sm font-extrabold text-brand-dark">
          SVIGITY Coins: {balance}
        </Link>
      </div>

      {orders.length === 0 && (
        <div className="mt-16 flex flex-col items-center text-center">
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-orange-50 text-5xl">{"\u{1F37D}\uFE0F"}</div>
          <h2 className="mt-4 text-xl font-extrabold">No orders yet</h2>
          <p className="mt-1 text-gray-600">When you order, you can track it here.</p>
          <Link href="/" className="mt-4 rounded-xl bg-brand-dark px-6 py-3 font-extrabold text-white">Browse cafes</Link>
        </div>
      )}

      {inProgress.length > 0 && (
        <section className="mt-5">
          <h2 className="font-bold text-gray-500">In progress</h2>
          {inProgress.map((o) => <OrderCard key={o.id} order={o} rated={rated} />)}
        </section>
      )}

      {past.length > 0 && (
        <section className="mt-6">
          <h2 className="font-bold text-gray-500">Past orders</h2>
          {past.map((o) => <OrderCard key={o.id} order={o} rated={rated} />)}
        </section>
      )}

      <form action={logout}>
        <button className="mt-8 w-full rounded-xl border border-gray-300 py-3 font-bold">Log out</button>
      </form>
    </main>
  );
}