"use client";

import Link from "next/link";
import { useState } from "react";

export type CafeLocation = {
  id: string;
  name: string;
  outlets: { id: string; name: string; total: number; open: number }[];
};

export default function Cafes({
  locations,
  children,
}: {
  locations: CafeLocation[];
  children?: React.ReactNode;
}) {
  const [q, setQ] = useState("");
  const term = q.trim().toLowerCase();
  const shown = locations
    .map((l) => ({ ...l, outlets: l.outlets.filter((o) => o.name.toLowerCase().includes(term)) }))
    .filter((l) => l.outlets.length > 0);

  return (
    <>
      <div className="relative mt-4">
        <svg viewBox="0 0 24 24" className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
        </svg>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search for a cafe"
          aria-label="Search for a cafe"
          className="w-full rounded-xl bg-surface py-3 pl-12 pr-4 font-medium outline-none placeholder:text-gray-500 focus:ring-2 focus:ring-brand/40"
        />
      </div>

      {!term && children}

      {shown.length === 0 && <p className="mt-8 text-gray-600">No cafes found. Try another name.</p>}

      {shown.map((location) => (
        <section key={location.id} className="mt-8">
          <h2 className="text-xl font-extrabold">{location.name}</h2>
          <div className="mt-3 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {location.outlets.map((o) => (
              <Link key={o.id} href={`/outlet/${o.id}`} className="block overflow-hidden rounded-2xl border border-gray-200 transition-shadow hover:shadow-md">
                <div className="flex h-32 items-center justify-center bg-gradient-to-br from-orange-100 to-orange-300 text-6xl font-extrabold text-brand-dark/70">
                  {o.name[0]}
                </div>
                <div className="p-3">
                  <p className="text-lg font-extrabold">{o.name}</p>
                  <p className="text-sm text-gray-600">{location.name}</p>
                  <p className="mt-2 flex items-center gap-2 text-sm font-semibold">
                    <span className={`h-2 w-2 rounded-full ${o.open > 0 ? "bg-ok" : "bg-red-500"}`} />
                    {o.open > 0 ? `${o.open} of ${o.total} dishes available now` : "No dishes available now"}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}