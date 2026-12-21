import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { logout } from "../(auth)/login/actions";

export default async function MerchantPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "merchant") redirect("/");

  const { data: outlet } = await supabase
    .from("outlets").select("name").eq("owner_id", user.id).maybeSingle();

  return (
    <main className="mx-auto max-w-xl p-4">
      <h1 className="text-2xl font-bold">{outlet?.name ?? "No outlet assigned"}</h1>
      <form action={logout}>
        <button className="mt-4 underline">Log out</button>
      </form>
    </main>
  );
}