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
