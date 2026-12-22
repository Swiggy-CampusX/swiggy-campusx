import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Rewards" };

const ways = [
  { coins: 10, title: "First order", text: "Your first completed order" },
  { coins: 5, title: "Repeat order", text: "Each order after your first" },
  { coins: 10, title: "New cafe", text: "Extra for trying a cafe you have not ordered from" },
];

export default async function RewardsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles").select("colleges(coin_name)").eq("id", user.id).maybeSingle();
  const college = Array.isArray(profile?.colleges) ? profile?.colleges[0] : profile?.colleges;
  const coinName: string = college?.coin_name ?? "SVIGITY Coins";

  const { data } = await supabase
    .from("coin_transactions")
    .select("id, reason, coins, created_at")
    .order("created_at", { ascending: false });
  const history = (data ?? []) as { id: string; reason: string; coins: number; created_at: string }[];
  const balance = history.reduce((sum, row) => sum + row.coins, 0);

  return (
    <main className="mx-auto w-full max-w-xl px-4 pb-10 pt-4 md:max-w-4xl">
      <div className="flex items-center gap-3">
        <Link href="/" aria-label="Back to cafes" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 5 8 12l7 7" />
          </svg>
        </Link>
        <h1 className="text-2xl font-extrabold">Rewards</h1>
      </div>

      <section className="mt-4 rounded-3xl bg-gradient-to-br from-brand to-brand-dark p-6 text-white">
        <p className="font-bold opacity-90">{coinName}</p>
        <p className="mt-2 text-6xl font-extrabold leading-none">{balance}</p>
        <p className="mt-2 text-sm font-semibold opacity-90">coins in your wallet</p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-extrabold">How you earn</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {ways.map((w) => (
            <div key={w.title} className="flex items-center gap-4 rounded-2xl border border-gray-200 p-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-orange-50 text-lg font-extrabold text-brand-dark">
                +{w.coins}
              </span>
              <span>
                <span className="block font-extrabold">{w.title}</span>
                <span className="block text-sm text-gray-600">{w.text}</span>
              </span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm text-gray-600">
          Coins are added when an order is collected or delivered. Spending coins is planned for a later version.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-extrabold">History</h2>
        {history.length === 0 ? (
          <div className="mt-3 rounded-2xl bg-surface p-6 text-center">
            <p className="font-extrabold">No coins yet</p>
            <p className="mt-1 text-sm text-gray-600">Complete an order to earn your first ones.</p>
            <Link href="/" className="mt-4 inline-block rounded-xl bg-brand-dark px-6 py-3 font-extrabold text-white">Browse cafes</Link>
          </div>
        ) : (
          <div className="mt-2">
            {history.map((row) => (
              <div key={row.id} className="flex items-center justify-between gap-3 border-b border-gray-200 py-3">
                <span className="min-w-0">
                  <span className="block font-bold">{row.reason}</span>
                  <span className="block text-sm text-gray-600">
                    {new Date(row.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" })}
                  </span>
                </span>
                <span className="shrink-0 rounded-full bg-green-50 px-3 py-1 font-extrabold text-green-700">+{row.coins}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
