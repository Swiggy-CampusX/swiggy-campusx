"use client";

import { useEffect, useState, useTransition } from "react";
import { placeOrder } from "./actions";

type Item = {
  id: string; name: string; category: string | null; is_veg: boolean;
  price: number; availability: string; is_sample: boolean;
};
type Cart = Record<string, { name: string; price: number; qty: number }>;

const rupee = "\u20B9";

const labels: Record<string, string> = {
  available: "Available",
  limited: "Limited stock",
  almost_sold_out: "Almost sold out",
  out_of_stock: "Out of stock",
  unavailable: "Temporarily unavailable",
};

const tone: Record<string, string> = {
  available: "text-green-700",
  limited: "text-amber-600",
  almost_sold_out: "text-orange-600",
  out_of_stock: "text-red-600",
  unavailable: "text-red-600",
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

function Adder({ qty, onChange }: { qty: number; onChange: (by: number) => void }) {
  return qty > 0 ? (
    <div className="flex h-9 w-24 shrink-0 items-center justify-between rounded-lg border border-gray-300 bg-white px-1 text-green-700 shadow-sm">
      <button onClick={() => onChange(-1)} aria-label="Remove one" className="h-8 w-8 text-xl font-bold">{"\u2212"}</button>
      <span className="font-extrabold">{qty}</span>
      <button onClick={() => onChange(1)} aria-label="Add one" className="h-8 w-8 text-xl font-bold">+</button>
    </div>
  ) : (
    <button onClick={() => onChange(1)} className="h-9 w-24 shrink-0 rounded-lg border border-gray-300 bg-white font-extrabold text-green-700 shadow-sm">
      ADD
    </button>
  );
}

export default function Menu({ outletId, items, locations, badges, defaultLocationId }: {
  outletId: string;
  items: Item[];
  locations: { id: string; name: string }[];
  defaultLocationId?: string;
  badges: Record<string, string>;
}) {
  const [cart, setCart] = useState<Cart>({});
  const [open, setOpen] = useState(false);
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
  const count = lines.reduce((n, [, l]) => n + l.qty, 0);
  const subtotal = lines.reduce((sum, [, line]) => sum + line.price * line.qty, 0);
  const fee = fulfilment === "delivery" ? 20 : 0;
  const sheetOpen = open && lines.length > 0;

  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [sheetOpen]);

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

  const field = "w-full rounded-xl border border-gray-300 bg-white p-3 font-medium";

  return (
    <>
      {items.length === 0 && (
        <p className="mt-10 text-center text-gray-600">No dishes found. Try clearing a filter or searching for another dish.</p>
      )}

      {items.map((item, index) => {
        const orderable = !["out_of_stock", "unavailable"].includes(item.availability);
        return (
          <div key={item.id}>
            {item.category !== items[index - 1]?.category && (
              <h2 className="mt-6 text-lg font-extrabold">{item.category ?? "Menu"}</h2>
            )}
            <div className={`flex items-start justify-between gap-4 border-b border-gray-200 py-5 ${orderable ? "" : "opacity-60"}`}>
              <div className="min-w-0">
                <Mark veg={item.is_veg} />
                <p className="mt-1 text-base font-extrabold leading-snug">{item.name}</p>
                <p className="mt-0.5 font-bold">{rupee}{item.price}</p>
                <p className={`mt-1 flex items-center gap-1.5 text-xs font-bold ${tone[item.availability]}`}>
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  {labels[item.availability]}
                </p>
                {item.is_sample && <p className="mt-1 text-xs text-gray-500">Sample data</p>}
                {badges[item.id] && <p className="mt-1 text-xs font-semibold text-brand-dark">{badges[item.id]}</p>}
              </div>
              {orderable ? (
                <Adder qty={cart[item.id]?.qty ?? 0} onChange={(by) => change(item, by)} />
              ) : (
                <span className="shrink-0 text-xs font-bold text-red-600">Not available</span>
              )}
            </div>
          </div>
        );
      })}

      {lines.length > 0 && (
        <>
          <div className="h-24" />
          <button
            onClick={() => setOpen(true)}
            className="fixed inset-x-4 bottom-20 md:bottom-6 z-40 mx-auto flex max-w-xl items-center justify-between rounded-xl bg-green-700 px-4 py-3 text-white shadow-lg md:max-w-4xl"
          >
            <span className="font-bold">
              {count} {count === 1 ? "item" : "items"} <span className="opacity-80">| {rupee}{subtotal}</span>
            </span>
            <span className="font-extrabold">View cart</span>
          </button>
        </>
      )}

      {sheetOpen && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50" onClick={() => setOpen(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Your cart"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white p-4 pb-6 md:max-w-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold">Your cart</h2>
              <button onClick={() => setOpen(false)} aria-label="Close cart" className="flex h-9 w-9 items-center justify-center rounded-full bg-surface text-xl">
                {"\u00D7"}
              </button>
            </div>

            <div className="mt-2">
              {lines.map(([id, line]) => (
                <div key={id} className="flex items-center justify-between gap-3 border-b border-gray-200 py-3">
                  <span className="min-w-0 font-bold">{line.name}</span>
                  <div className="flex shrink-0 items-center gap-3">
                    <Adder qty={line.qty} onChange={(by) => change({ id, name: line.name, price: line.price }, by)} />
                    <span className="w-14 text-right font-bold">{rupee}{line.price * line.qty}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-surface p-1">
              {(["pickup", "delivery"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFulfilment(f)}
                  aria-pressed={fulfilment === f}
                  className={`rounded-lg py-2 font-bold ${fulfilment === f ? "bg-white shadow-sm" : "text-gray-500"}`}
                >
                  {f === "pickup" ? "Pickup" : "Delivery"}
                </button>
              ))}
            </div>
            <p className="mt-1 text-xs text-gray-500">
              {fulfilment === "pickup" ? "Skip the queue and collect from the cafe." : "Delivered to the location you choose."}
            </p>

            {fulfilment === "delivery" && (
              <label className="mt-3 flex flex-col gap-1 text-sm font-semibold">
                Deliver to
                <select value={locationId} onChange={(e) => setLocationId(e.target.value)} className={field}>
                  {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                </select>
              </label>
            )}

            <label className="mt-3 flex flex-col gap-1 text-sm font-semibold">
              Schedule for later (leave empty to order now)
              <input type="datetime-local" value={time} onChange={(e) => setTime(e.target.value)} className={field} />
            </label>

            <div className="mt-4 rounded-xl border border-gray-200 p-3 text-sm">
              <div className="flex justify-between"><span>Item total</span><span>{rupee}{subtotal}</span></div>
              <div className="mt-1 flex justify-between">
                <span>Delivery fee (sample)</span><span>{rupee}{fee}</span>
              </div>
              <div className="mt-2 flex justify-between border-t border-gray-200 pt-2 text-base font-extrabold">
                <span>To pay</span><span>{rupee}{subtotal + fee}</span>
              </div>
            </div>

            {error && <p className="mt-3 font-semibold text-red-600">{error}</p>}
            <button
              onClick={checkout}
              disabled={pending}
              className="mt-4 w-full rounded-xl bg-green-700 py-3 text-lg font-extrabold text-white disabled:opacity-50"
            >
              {pending ? "Placing order..." : `Place order ${"\u00B7"} ${rupee}${subtotal + fee}`}
            </button>
            <p className="mt-2 text-center text-xs text-gray-500">Payment is simulated.</p>
          </div>
        </div>
      )}
    </>
  );
}