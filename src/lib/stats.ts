import { createClient } from "@/lib/supabase/server";

export type Stat = {
  food_item_id: string; outlet_id: string; name: string;
  rating: number | null; rating_count: number;
  recent_orders: number; repeat_buyers: number; hype_score: number;
};

export async function getStats(): Promise<Stat[]> {
  const supabase = await createClient();
  const { data } = await supabase.rpc("food_stats");
  return (data ?? []) as Stat[];
}

// 0 to 5 flames, relative to the most popular dish on campus
export function flames(stat: Stat, all: Stat[]) {
  const max = Math.max(...all.map((s) => s.hype_score), 1);
  return Math.ceil((5 * stat.hype_score) / max);
}
