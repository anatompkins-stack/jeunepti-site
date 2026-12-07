import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentMember } from "@/lib/supabase/server";
import { money } from "@/lib/brand";
import { STATUS_LABEL, orderNo, type Order } from "@/lib/orders";

export default async function Account() {
  const { supabase, user, profile } = await getCurrentMember();
  if (!user) redirect("/login");
  const { data } = await supabase.from("orders").select("*").eq("member_id", user.id).order("created_at", { ascending: false });
  const orders = (data ?? []) as Order[];
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <p className="caps text-violet">My account</p>
      <h1 className="mt-2 font-serif text-4xl font-bold">My orders</h1>
      <p className="mt-2 text-muted">{profile?.full_name} · {user.email}{profile?.pricing_group === "family" ? " · Family & Friends pricing" : ""}</p>
      <ul className="mt-6 space-y-2">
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
