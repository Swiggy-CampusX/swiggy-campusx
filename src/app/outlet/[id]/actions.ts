"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function placeOrder(input: {
  outletId: string;
  items: { id: string; qty: number }[];
  fulfilment: "pickup" | "delivery";
  locationId: string;
  time: string; // "" means order now, otherwise a campus (IST) date and time
}): Promise<{ error: string }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?message=Log+in+to+place+your+order");

  const { error } = await supabase.rpc("place_order", {
    p_outlet: input.outletId,
    p_items: input.items,
    p_fulfilment: input.fulfilment,
    p_location: input.fulfilment === "delivery" ? input.locationId : null,
    p_scheduled: input.time ? `${input.time}:00+05:30` : null,
  });
  if (error) return { error: error.message };
  redirect("/orders");
}
