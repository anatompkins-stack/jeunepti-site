import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentMember } from "@/lib/supabase/server";
import { money } from "@/lib/brand";
import { STATUS_LABEL, orderNo, type Order } from "@/lib/orders";
import PlanTable from "@/components/PlanTable";
import { planMath, fmtNum, FREQ, type PlanItem } from "@/lib/plan";
import DoseLogger from "./DoseLogger";
import { deleteLog } from "./actions";

export default async function Account() {
  const { supabase, user, profile } = await getCurrentMember();
  if (!user) redirect("/login");
  const { data } = await supabase.from("orders").select("*").eq("member_id", user.id).order("created_at", { ascending: false });
  const orders = (data ?? []) as Order[];
  const { data: plan } = await supabase.from("plan_items").select("*").eq("member_id", user.id).eq("active", true).order("created_at");
  const items = (plan ?? []) as PlanItem[];
  const { data: logData } = await supabase.from("dose_logs").select("*").eq("member_id", user.id).order("taken_at", { ascending: false }).limit(60);
  const logs = (logData ?? []) as { id: number; plan_item_id: number | null; compound: string; taken_at: string; amount: number; unit: string; site: string | null; notes: string | null }[];
  const tz = "America/New_York";
  const fmtWhen = (d: string | Date) => new Date(d).toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: tz });
  const loggers = items.map((p) => {
    const last = logs.find((l) => l.plan_item_id === p.id);
    const per = FREQ[p.frequency]?.perWeek ?? 1;
    const next = last ? new Date(new Date(last.taken_at).getTime() + (7 / per) * 86400000) : null;
    return { id: p.id, compound: p.compound, vial_mg: p.vial_mg, dose: p.dose, dose_unit: p.dose_unit,
      units: Number(fmtNum(planMath(p).units, 1)), lastTaken: last ? fmtWhen(last.taken_at) : null,
      nextDue: next ? next.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: tz }) : null };
  });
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
      {items.length > 0 && (
        <section id="log" className="mt-8">
          <h2 className="font-serif text-2xl font-bold">Log a dose</h2>
          <p className="mt-1 text-sm text-muted">Tap <strong>Log it</strong> each time. The time is filled in for now; change it if you&apos;re logging later.</p>
          <div className="mt-3 space-y-3">{loggers.map((it) => <DoseLogger key={it.id} item={it} />)}</div>
          <h3 className="mt-6 font-serif text-xl font-bold">My log</h3>
          {logs.length === 0 ? <p className="mt-2 text-muted">Nothing logged yet.</p> : (
            <ul className="mt-2 divide-y divide-line rounded-2xl border border-line bg-white text-sm">
              {logs.map((l) => (
                <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2">
                  <span><strong>{fmtWhen(l.taken_at)}</strong> · {l.compound} {Number(l.amount)} {l.unit}{l.site ? ` · ${l.site}` : ""}{l.notes ? ` · ${l.notes}` : ""}</span>
                  <form action={deleteLog}><input type="hidden" name="id" value={l.id} /><button className="text-red-700 underline" aria-label={`Delete ${l.compound} entry`}>Delete</button></form>
                </li>
              ))}
            </ul>
          )}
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
