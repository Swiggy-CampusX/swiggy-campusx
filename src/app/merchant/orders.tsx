import { createClient } from "@/lib/supabase/server";
import { updateOrder } from "./actions";

type Order = {
  id: string; status: string; fulfilment: string; total: number;
  scheduled_for: string | null;
  order_items: { name: string; quantity: number }[];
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
    .select("id, status, fulfilment, total, scheduled_for, order_items(name, quantity)")
    .eq("outlet_id", outletId)
    .not("status", "in", "(collected,delivered,rejected,cancelled)")
    .order("created_at");
  if (error) throw new Error(error.message);
  const orders = (data ?? []) as Order[];

  return (
    <section className="mt-6">
      <h2 className="text-xl font-bold">Active orders ({orders.length})</h2>
      {orders.map((order) => (
        <div key={order.id} className="mt-3 rounded border border-orange-500 p-3">
          <p className="font-medium">
            #{order.id.slice(0, 6)} · {order.fulfilment} · &#8377;{order.total} · {order.status}
          </p>
          {order.scheduled_for && (
            <p>Scheduled: {new Date(order.scheduled_for).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</p>
          )}
          <ul>
            {order.order_items.map((item) => (
              <li key={item.name}>{item.quantity} x {item.name}</li>
            ))}
          </ul>
          {nextSteps(order).map((status) => (
            <form key={status} action={updateOrder} className="mr-2 mt-2 inline-block">
              <input type="hidden" name="id" value={order.id} />
              <input type="hidden" name="status" value={status} />
              <button className="rounded bg-orange-500 px-3 py-2 text-white">
                Mark {status.replaceAll("_", " ")}
              </button>
            </form>
          ))}
        </div>
      ))}
    </section>
  );
}
