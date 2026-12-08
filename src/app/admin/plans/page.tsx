import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentMember } from "@/lib/supabase/server";
import { planMath, fmtDose, fmtNum, fmtDate, statusOf, FREQ, type PlanItem } from "@/lib/plan";

type Row = PlanItem & { profiles: { full_name: string | null; email: string } | null };

export default async function AllPlans() {
  const { supabase, profile } = await getCurrentMember();
  if (profile?.role !== "admin") redirect("/");
  const { data } = await supabase.from("plan_items").select("*, profiles(full_name, email)").eq("active", true);
  const { data: people } = await supabase.from("profiles").select("id, full_name, email").eq("status", "approved").order("full_name");
  const rows = ((data ?? []) as Row[]).map((r) => ({ r, m: planMath(r) }))
    .sort((a, b) => (a.m.daysLeft ?? 9999) - (b.m.daysLeft ?? 9999));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="caps text-violet"><Link href="/admin" className="underline">Admin</Link> / Charts</p>
      <h1 className="mt-2 font-serif text-4xl font-bold">Member charts</h1>
      <p className="mt-2 text-muted">Everyone&apos;s active items, sorted by who runs out first.</p>

      <section className="mt-6">
        <h2 className="font-serif text-2xl font-bold">Open a chart</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {(people ?? []).map((p) => <Link key={p.id} href={`/admin/members/${p.id}`} className="btn btn-ghost min-h-[36px] text-sm">{p.full_name || p.email}</Link>)}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-serif text-2xl font-bold">Reorder watch</h2>
        <div className="mt-3 overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-lilac"><tr>{["Member", "Compound", "Amount", "Draw", "How often", "Supply"].map((h) => <th key={h} className="px-3 py-3 font-semibold">{h}</th>)}</tr></thead>
            <tbody>
              {rows.map(({ r, m }) => {
                const st = statusOf(m.daysLeft);
                return (
                  <tr key={r.id} className="border-t border-line">
                    <td className="px-3 py-3"><Link href={`/admin/members/${r.member_id}`} className="font-semibold text-violet underline">{r.profiles?.full_name || r.profiles?.email}</Link></td>
                    <td className="px-3 py-3">{r.compound} {fmtNum(Number(r.vial_mg))}mg</td>
                    <td className="px-3 py-3">{fmtDose(r)}</td>
                    <td className="px-3 py-3 font-semibold">{fmtNum(m.units, 1)} units</td>
                    <td className="px-3 py-3">{FREQ[r.frequency]?.label}</td>
                    <td className="px-3 py-3"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${st.cls}`}>{st.label}</span>
                      {m.runOut && <span className="ml-2 text-muted">out ~{fmtDate(m.runOut)}</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {rows.length === 0 && <p className="p-4 text-muted">No charts yet. Open a member above to start one.</p>}
        </div>
      </section>
    </div>
  );
}
