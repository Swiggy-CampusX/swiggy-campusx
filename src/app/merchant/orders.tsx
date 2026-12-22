import { createClient } from "@/lib/supabase/server";
import { updateOrder } from "./actions";

type Order = {
  id: string; status: string; fulfilment: string; total: number;
  scheduled_for: string | null;
  delivery: { name: string } | null;
  order_items: { name: string; quantity: number }[];
};

const rupee = "\u20B9";

const statusLabel: Record<string, string> = {
  placed: "New order",
  accepted: "Accepted",
  preparing: "Preparing",
  ready: "Ready",
  picked_up: "Picked up",
  out_for_delivery: "Out for delivery",
};

const statusStyle: Record<string, string> = {
  placed: "bg-red-50 text-red-700",
  accepted: "bg-orange-50 text-brand-dark",
  preparing: "bg-orange-50 text-brand-dark",
  ready: "bg-green-50 text-green-700",
  picked_up: "bg-green-50 text-green-700",
  out_for_delivery: "bg-green-50 text-green-700",
};

const actionLabel: Record<string, string> = {
  accepted: "Accept order",
  rejected: "Reject",
  preparing: "Start preparing",
  ready: "Mark ready",
  collected: "Mark collected",
  picked_up: "Mark picked up",
  out_for_delivery: "Out for delivery",
  delivered: "Mark delivered",
};

function nextSteps(order: Order): string[] {
  const delivery = order.fulfilment === "delivery";
  const steps: Record<string, string[]> = {
    placed: ["accepted", "rejected"],
    accepted: ["preparing"],
    preparing: ["ready"],
    ready: [delivery ? "picked_up" : "collected"],
    picked_up: ["out_for_delivery"],
    out_for_delivery: ["delivered"],
  };
  return steps[order.status] ?? [];
}

export default async function Orders({ outletId }: { outletId: string }) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select("id, status, fulfilment, total, scheduled_for, delivery:campus_locations(name), order_items(name, quantity)")
    .eq("outlet_id", outletId)
    .not("status", "in", "(collected,delivered,rejected,cancelled)")
    .order("created_at");
  if (error) throw new Error(error.message);
  const orders = (data ?? []) as unknown as Order[];
  const fresh = orders.filter((o) => o.status === "placed").length;

  return (
    <section className="mt-8">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-extrabold">Active orders ({orders.length})</h2>
        {fresh > 0 && (
          <span className="rounded-full bg-red-600 px-3 py-1 text-sm font-extrabold text-white">
            {fresh} new
          </span>
        )}
      </div>

      {orders.length === 0 && (
        <div className="mt-4 rounded-2xl bg-surface p-6 text-center">
          <p className="text-3xl">{"\u{1F37D}\uFE0F"}</p>
          <p className="mt-2 font-extrabold">No active orders</p>
          <p className="text-sm text-gray-600">New orders appear here by themselves.</p>
        </div>
      )}

      <div className="mt-3 grid gap-4 md:grid-cols-2">
        {orders.map((order) => (
          <div key={order.id} className="rounded-2xl border border-gray-200 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-lg font-extrabold">#{order.id.slice(0, 6)}</p>
                <p className="text-sm text-gray-600">
                  {order.fulfilment === "delivery"
                    ? `Delivery${order.delivery?.name ? ` to ${order.delivery.name}` : ""}`
                    : "Pickup"}
                </p>
              </div>
              <div className="text-right">
                <span className={`inline-block rounded-full px-3 py-1 text-xs font-extrabold ${statusStyle[order.status] ?? "bg-surface"}`}>
                  {statusLabel[order.status] ?? order.status}
                </span>
                <p className="mt-1 font-extrabold">{rupee}{order.total}</p>
              </div>
            </div>

            {order.scheduled_for && (
              <p className="mt-2 rounded-lg bg-orange-50 px-3 py-1.5 text-sm font-bold text-brand-dark">
                Scheduled for {new Date(order.scheduled_for).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}
              </p>
            )}

            <ul className="mt-3 border-t border-gray-200 pt-3">
              {order.order_items.map((item) => (
                <li key={item.name} className="flex justify-between py-0.5 font-semibold">
                  <span>{item.name}</span>
                  <span className="text-gray-600">x {item.quantity}</span>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex flex-col gap-2">
              {nextSteps(order).map((status) => (
                <form key={status} action={updateOrder} className="flex gap-2">
                  <input type="hidden" name="id" value={order.id} />
                  <input type="hidden" name="status" value={status} />
                  {status === "rejected" && (
                    <input
                      name="reason"
                      maxLength={120}
                      placeholder="Reason (optional)"
                      aria-label="Reason for rejecting"
                      className="min-w-0 flex-1 rounded-xl border border-gray-300 p-2.5 text-sm"
                    />
                  )}
                  <button
                    className={
                      status === "rejected"
                        ? "shrink-0 rounded-xl border border-red-600 px-4 py-2.5 font-extrabold text-red-600"
                        : "w-full rounded-xl bg-green-700 px-4 py-3 font-extrabold text-white"
                    }
                  >
                    {actionLabel[status] ?? status}
                  </button>
                </form>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}