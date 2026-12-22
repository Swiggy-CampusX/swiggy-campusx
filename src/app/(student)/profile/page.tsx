import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function save(formData: FormData) {
    "use server";
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect("/login");

    const { data: location } = await supabase
        .from("campus_locations").select("id, college_id")
        .eq("id", String(formData.get("location"))).single();
    if (!location) redirect("/profile?status=error");

    const { error } = await supabase
        .from("profiles")
        .update({ college_id: location.college_id, location_id: location.id })
        .eq("id", user.id);
    redirect(`/profile?status=${error ? "error" : "saved"}`);
}

export const metadata = { title: "My location" };

export default async function ProfilePage({
    searchParams,
}: {
    searchParams: Promise<{ status?: string }>;
}) {
    const { status } = await searchParams;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect("/login");

    const { data: profile } = await supabase
        .from("profiles").select("location_id").eq("id", user.id).single();
    const { data: colleges } = await supabase
        .from("colleges").select("name, campus_locations(id, name)");

    return (
        <main className="mx-auto w-full max-w-xl md:max-w-4xl p-4">
            <Link href="/" className="underline">← All cafes</Link>
            <h1 className="mt-4 text-2xl font-bold">Your campus location</h1>

            <form action={save} className="mt-4 flex flex-col gap-3">
                <select name="location" required defaultValue={profile?.location_id ?? ""}
                    className="rounded-xl border bg-white p-3 text-black">
                    <option value="" disabled>Choose your college and location</option>
                    {colleges?.map((college) => (
                        <optgroup key={college.name} label={college.name}>
                            {college.campus_locations.map((l) => (
                                <option key={l.id} value={l.id}>{l.name}</option>
                            ))}
                        </optgroup>
                    ))}
                </select>
                <button className="rounded-xl bg-orange-600 p-3 font-bold text-white">Save</button>
                {status === "saved" && <p className="text-green-500">Saved!</p>}
                {status === "error" && <p className="text-red-500">Could not save. Try again.</p>}
            </form>
        </main>
    );
}