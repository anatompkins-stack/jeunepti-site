import { redirect } from "next/navigation";
import { getCurrentMember } from "@/lib/supabase/server";
import CartView from "./CartView";

export default async function CartPage() {
  const { user, profile } = await getCurrentMember();
  if (!user) redirect("/login");
  if (profile?.status !== "approved" && profile?.role !== "admin") redirect("/pending");
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <p className="caps text-violet">Members</p>
      <h1 className="mt-2 font-serif text-4xl font-bold">Your cart</h1>
      <CartView group={profile?.pricing_group ?? "standard"} name={profile?.full_name ?? ""} phone={profile?.phone ?? ""} />
    </div>
  );
}
