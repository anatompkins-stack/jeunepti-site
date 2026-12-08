import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentMember } from "@/lib/supabase/server";
import { money } from "@/lib/brand";
import { STATUS_LABEL, orderNo, type Order } from "@/lib/orders";
import PlanTable from "@/components/PlanTable";
import type { PlanItem } from "@/lib/plan";

export default async function Account() {
  const { supabase, user, profile } = await getCurrentMember();
  if (!user) redirect("/login");
  const { data } = await supabase.from("orders").select("*").eq("member_id", user.id).order("created_at", { ascending: false });
  const orders = (data ?? []) as Order[];
  const { data: plan } = await supabase.from("plan_items").select("*").eq("member_id", user.id).eq("active", true).order("created_at");
  const items = (plan ?? []) as PlanItem[];
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <p className="caps text-violet">My account</p>
      <h1 className="mt-2 font-serif text-4xl font-bold">My account</h1>
      <p className="mt-2 text-muted">{profile?.full_name} · {user.email}{profile?.pricing_group === "family" ? " · Family & Friends pricing" : ""}</p>
      {items.length > 0 && (
        <section id="chart" className="mt-8">
          <h2 className="font-serif text-2xl font-bold">My chart</h2>
          <p className="mt-1 text-sm text-muted">Set up by Ana. Units are for a U-100 insulin syringe. Questions? Message Ana before changing anything.</p>
          <div className="mt-3"><PlanTable items={items} /></div>
        </section>
      )}
      <h2 className="mt-8 font-serif text-2xl font-bold">Orders</h2>
      <ul className="mt-3 space-y-2">
        {orders.map((o) => (
          <li key={o.id}>
            <Link href={`/orders/${o.id}`} className="flex flex-wrap justify-between gap-2 rounded-xl border border-line bg-white px-4 py-3 hover:border-violet">
              <span><strong>{orderNo(o.id)}</strong> · {new Date(o.created_at).toLocaleDateString("en-US", { timeZone: "America/New_York" })}</span>
              <span>{STATUS_LABEL[o.status]} · <strong>{money(Number(o.total))}</strong></span>
            </Link>
          </li>
        ))}
      </ul>
      {orders.length === 0 && <p className="mt-6">No orders yet. <Link href="/catalog" className="text-violet underline">Browse the catalog</Link>.</p>}
    </div>
  );
}
