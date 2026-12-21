"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const statuses = [
  "available", "limited", "almost_sold_out", "out_of_stock", "unavailable",
];

export async function updateStock(formData: FormData) {
  const id = String(formData.get("id"));
  const availability = String(formData.get("availability"));
  if (!statuses.includes(availability)) return;

  const supabase = await createClient();
  const { error } = await supabase
    .from("food_items")
    .update({ availability })
    .eq("id", id);

  if (error) throw new Error(error.message);
  revalidatePath("/merchant");
}