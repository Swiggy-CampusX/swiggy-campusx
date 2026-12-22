import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Rewards" };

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
    <main className="mx-auto w-full max-w-xl md:max-w-4xl pb-10">
      <header className="rounded-b-3xl bg-orange-600 p-5 text-white">
        <Link href="/" className="text-sm underline">Back to cafes</Link>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight">{coinName}</h1>
        <p className="mt-4 text-5xl font-extrabold">{balance}</p>
        <p className="text-sm">coins in your wallet</p>
      </header>

      <section className="mt-6 px-4">
        <h2 className="text-xl font-bold">How you earn</h2>
        <ul className="mt-2 list-disc pl-5">
          <li>10 coins for your first completed order</li>
          <li>5 coins for each repeat order</li>
          <li>10 extra coins when you try a new cafe</li>
        </ul>
        <p className="mt-2 text-sm opacity-70">
          Coins are added when an order is collected or delivered. Spending coins is planned for a later version.
        </p>
      </section>

      <section className="mt-6 px-4">
        <h2 className="text-xl font-bold">History</h2>
        {history.length === 0 ? (
          <p className="mt-2 opacity-70">No coins yet. Complete an order to earn your first ones.</p>
        ) : (
          history.map((row) => (
            <div key={row.id} className="flex items-center justify-between border-b border-gray-500/30 py-3">
              <span>
                {row.reason}
                <span className="block text-sm opacity-70">
                  {new Date(row.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </span>
              </span>
              <span className="font-bold text-orange-500">+{row.coins}</span>
            </div>
          ))
        )}
      </section>
    </main>
  );
}