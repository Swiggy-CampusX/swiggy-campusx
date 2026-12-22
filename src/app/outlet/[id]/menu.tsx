"use client";

import { useState, useTransition } from "react";
import { placeOrder } from "./actions";

type Item = {
  id: string; name: string; category: string | null; is_veg: boolean;
  price: number; availability: string; is_sample: boolean;
};
type Cart = Record<string, { name: string; price: number; qty: number }>;

const labels: Record<string, string> = {
  available: "Available",
  limited: "Limited Stock",
  almost_sold_out: "Almost Sold Out",
  out_of_stock: "Out of Stock",
  unavailable: "Temporarily Unavailable",
};

const colours: Record<string, string> = {
  available: "text-green-500",
  limited: "text-amber-500",
  almost_sold_out: "text-orange-500",
  out_of_stock: "text-red-500",
  unavailable: "text-red-500",
};

export default function Menu({ outletId, items, locations, badges, defaultLocationId }: {
  outletId: string;
  items: Item[];
  locations: { id: string; name: string }[];
  defaultLocationId?: string;
  badges: Record<string, string>;
}) {
  const [cart, setCart] = useState<Cart>({});
  const [fulfilment, setFulfilment] = useState<"pickup" | "delivery">("pickup");
  const [locationId, setLocationId] = useState(
    locations.some((l) => l.id === defaultLocationId) ? defaultLocationId! : locations[0]?.id ?? ""
  );
  const [time, setTime] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function change(item: { id: string; name: string; price: number }, by: number) {
    setCart((old) => {
      const next = { ...old };
      const qty = Math.min(20, (next[item.id]?.qty ?? 0) + by);
      if (qty <= 0) delete next[item.id];
      else next[item.id] = { name: item.name, price: item.price, qty };
      return next;
    });
  }

  const lines = Object.entries(cart);
  const subtotal = lines.reduce((sum, [, line]) => sum + line.price * line.qty, 0);
  const fee = fulfilment === "delivery" ? 20 : 0;

  function checkout() {
    setError("");
    startTransition(async () => {
      const result = await placeOrder({
        outletId, fulfilment, locationId, time,
        items: lines.map(([id, line]) => ({ id, qty: line.qty })),
      });
      if (result?.error) setError(result.error);
    });
  }

  const step = "rounded-full bg-orange-600 px-4 py-2 font-bold text-white";
  const field = "rounded border bg-white p-2 text-black";

  return (
    <>
      {items.length === 0 && <p className="mt-6">No dishes found.</p>}

      {items.map((item, index) => {
        const orderable = !["out_of_stock", "unavailable"].includes(item.availability);
        return (
          <div key={item.id}>
            {item.category !== items[index - 1]?.category && (
              <h2 className="mt-8 text-xl font-bold text-orange-500">{item.category}</h2>
            )}
            <div className="flex items-center justify-between gap-3 border-b border-gray-500/30 py-4">
              <div>
                <p className="text-lg font-semibold">
                  <span className={item.is_veg ? "text-green-500" : "text-red-500"}>● </span>
                  {item.name}
                </p>
                <p className="text-sm opacity-70">
                  ₹{item.price} · <span className={`font-semibold ${colours[item.availability]}`}>{labels[item.availability]}</span>
                  {item.is_sample && " · Sample data"}
                </p>
                {badges[item.id] && <p className="text-sm text-orange-500">{badges[item.id]}</p>}
              </div>
              {orderable && (cart[item.id] ? (
                <div className="flex items-center gap-2">
                  <button onClick={() => change(item, -1)} className={step}>−</button>
                  <span>{cart[item.id].qty}</span>
                  <button onClick={() => change(item, 1)} className={step}>+</button>
                </div>
              ) : (
                <button onClick={() => change(item, 1)} className={step}>Add</button>
              ))}
            </div>
          </div>
        );
      })}

      {lines.length > 0 && (
        <a href="#cart" className="fixed inset-x-4 bottom-20 z-40 mx-auto flex max-w-xl items-center md:max-w-4xl justify-between rounded-2xl bg-orange-600 p-4 font-bold text-white shadow-lg">
          <span>{lines.reduce((n, [, l]) => n + l.qty, 0)} items</span>
          <span>View cart {"\u00B7"} {"\u20B9"}{subtotal}</span>
        </a>
      )}

      {lines.length > 0 && (
        <section id="cart" className="mt-8 flex flex-col gap-3 rounded-2xl border border-orange-500 p-4">
          <h2 className="text-lg font-bold">Your cart</h2>
          {lines.map(([id, line]) => (
            <div key={id} className="flex justify-between gap-3">
              <span>{line.qty} x {line.name}</span>
              <span>
                ₹{line.price * line.qty}{" "}
                <button onClick={() => change({ id, ...line }, -line.qty)} className="underline">Remove</button>
              </span>
            </div>
          ))}

          <select value={fulfilment} onChange={(e) => setFulfilment(e.target.value as "pickup" | "delivery")} className={field}>
            <option value="pickup">Pickup (skip the queue)</option>
            <option value="delivery">Delivery (₹20 sample fee)</option>
          </select>

          {fulfilment === "delivery" && (
            <select value={locationId} onChange={(e) => setLocationId(e.target.value)} className={field}>
              {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          )}

          <label className="flex flex-col gap-1">
            Schedule for later (leave empty to order now)
            <input type="datetime-local" value={time} onChange={(e) => setTime(e.target.value)} className={field} />
          </label>

          {error && <p className="text-red-500">{error}</p>}
          <button onClick={checkout} disabled={pending} className="rounded bg-orange-500 p-3 font-bold text-white disabled:opacity-50">
            {pending ? "Placing order..." : `Place order · ₹${subtotal + fee}`}
          </button>
          <p className="text-sm opacity-70">Payment is simulated.</p>
        </section>
      )}
    </>
  );
}
