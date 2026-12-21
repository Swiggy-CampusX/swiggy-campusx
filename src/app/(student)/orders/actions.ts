"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function cancelOrder(formData: FormData) {
  const supabase = await createClient();
  // if the cafe has already accepted, the database refuses and the page shows the new status
  await supabase.rpc("update_order_status", {
    p_order: String(formData.get("id")),
    p_status: "cancelled",
  });
  revalidatePath("/orders");
}

export async function rateFood(formData: FormData) {
  const supabase = await createClient();
  const score = (key: string) => Number(formData.get(key));
  const { error } = await supabase.rpc("rate_food", {
    p_item: String(formData.get("item")),
    p_taste: score("taste"),
    p_quality: score("quality"),
    p_quantity: score("quantity"),
    p_value: score("value"),
    p_comment: String(formData.get("comment") ?? ""),
  });
  if (error) throw new Error(error.message);
  revalidatePath("/orders");
  revalidatePath("/");
}
