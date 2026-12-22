"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function login(formData: FormData) {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: String(formData.get("email")),
    password: String(formData.get("password")),
  });

  if (error) redirect("/login?error=1");

  const { data: profile } = await supabase
    .from("profiles").select("role").eq("id", data.user.id).single();

  redirect(profile?.role === "merchant" ? "/merchant" : "/");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function signup(formData: FormData) {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: String(formData.get("email")),
    password: String(formData.get("password")),
    options: { data: { full_name: String(formData.get("name")) } },
  });

  if (error) redirect(`/login?mode=signup&message=${encodeURIComponent(error.message)}`);
  if (!data.session) redirect("/login?message=Check+your+email+to+confirm,+then+log+in");
  redirect("/profile");
}
