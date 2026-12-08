import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentMember } from "@/lib/supabase/server";
import PlanTable from "@/components/PlanTable";
import { FREQ, type PlanItem } from "@/lib/plan";
import { savePlanItem, deletePlanItem, startNewVial } from "../../actions";

const COMPOUNDS = ["Retatrutide", "Tirzepatide", "Semaglutide", "Cagrilintide", "Tesamorelin", "Sermorelin", "CJC-1295 + Ipamorelin", "Ipamorelin",
  "BPC-157", "TB-500", "Wolverine (BPC + TB)", "GHK-Cu", "KPV", "MOTS-c", "NAD+", "SS-31", "Epitalon", "Semax", "Selank", "PT-141", "DSIP", "AOD-9604", "Vitamin B12"];

function ItemForm({ member, item }: { member: string; item?: PlanItem }) {
  const k = item ? item.id : "new";
  return (
    <form action={savePlanItem} id={item ? `edit-${item.id}` : "add"} className="card scroll-mt-6 grid gap-3 md:grid-cols-4">
      <input type="hidden" name="member_id" value={member} />
      {item && <input type="hidden" name="id" value={item.id} />}
      <div className="md:col-span-2"><label htmlFor={`c-${k}`}>Compound</label>
        <input id={`c-${k}`} name="compound" list="compounds" required defaultValue={item?.compound} className="input mt-1" /></div>
      <div><label htmlFor={`v-${k}`}>Vial (mg)</label><input id={`v-${k}`} name="vial_mg" type="number" step="any" min="0" required defaultValue={item?.vial_mg} className="input mt-1" /></div>
      <div><label htmlFor={`w-${k}`}>Bac water (mL)</label><input id={`w-${k}`} name="water_ml" type="number" step="any" min="0" required defaultValue={item?.water_ml ?? 2} className="input mt-1" /></div>
      <div><label htmlFor={`d-${k}`}>Amount</label><input id={`d-${k}`} name="dose" type="number" step="any" min="0" required defaultValue={item?.dose} className="input mt-1" /></div>
      <div><label htmlFor={`u-${k}`}>Unit</label>
        <select id={`u-${k}`} name="dose_unit" defaultValue={item?.dose_unit ?? "mg"} className="input mt-1"><option value="mg">mg</option><option value="mcg">mcg</option></select></div>
      <div><label htmlFor={`f-${k}`}>How often</label>
        <select id={`f-${k}`} name="frequency" defaultValue={item?.frequency ?? "weekly"} className="input mt-1">
          {Object.entries(FREQ).map(([v, f]) => <option key={v} value={v}>{f.label}</option>)}
        </select></div>
      <div><label htmlFor={`t-${k}`}>When</label><input id={`t-${k}`} name="timing" placeholder="e.g. Sunday night" defaultValue={item?.timing ?? ""} className="input mt-1" /></div>
      <div><label htmlFor={`s-${k}`}>Current vial started</label><input id={`s-${k}`} name="vial_started" type="date" defaultValue={item?.vial_started ?? ""} className="input mt-1" /></div>
      <div><label htmlFor={`o-${k}`}>Extra vials on hand</label><input id={`o-${k}`} name="vials_on_hand" type="number" min="0" defaultValue={item?.vials_on_hand ?? 0} className="input mt-1" /></div>
      <div className="md:col-span-2"><label htmlFor={`n-${k}`}>Notes</label><input id={`n-${k}`} name="notes" defaultValue={item?.notes ?? ""} placeholder="e.g. increase next month" className="input mt-1" /></div>
      <label className="flex items-center gap-2 md:col-span-2"><input type="checkbox" name="active" defaultChecked={item ? item.active : true} /> Active</label>
      <div className="flex flex-wrap gap-2 md:col-span-2 md:justify-end">
        <button className="btn">{item ? "Save changes" : "Add to chart"}</button>
      </div>
    </form>
  );
}

export default async function MemberPlan({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, profile } = await getCurrentMember();
  if (profile?.role !== "admin") redirect("/");
  const { data: person } = await supabase.from("profiles").select("id, full_name, email, phone, pricing_group").eq("id", id).maybeSingle();
  if (!person) notFound();
  const { data } = await supabase.from("plan_items").select("*").eq("member_id", id).order("active", { ascending: false }).order("created_at");
  const items = (data ?? []) as PlanItem[];
  const { data: logData } = await supabase.from("dose_logs").select("*").eq("member_id", id).order("taken_at", { ascending: false }).limit(50);
  const logs = (logData ?? []) as { id: number; compound: string; taken_at: string; amount: number; unit: string; site: string | null; notes: string | null }[];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <datalist id="compounds">{COMPOUNDS.map((c) => <option key={c} value={c} />)}</datalist>
      <p className="caps text-violet"><Link href="/admin" className="underline">Admin</Link> / <Link href="/admin/plans" className="underline">Charts</Link></p>
      <h1 className="mt-2 font-serif text-4xl font-bold">{person.full_name || person.email}</h1>
      <p className="mt-1 text-muted">{person.email}{person.phone ? ` · ${person.phone}` : ""}{person.pricing_group === "family" ? " · Family & Friends" : ""}</p>
      <p className="mt-2 text-sm text-muted">{person.full_name?.split(" ")[0] || "They"} can see this chart (read-only) under My account → My chart. Units are for a U-100 insulin syringe.</p>

      <div className="mt-6"><PlanTable items={items} admin /></div>

      <h2 className="mt-10 font-serif text-2xl font-bold">Their log</h2>
      {logs.length === 0 ? <p className="mt-2 text-muted">Nothing logged yet.</p> : (
        <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-white text-sm">
          {logs.map((l) => (
            <li key={l.id} className="px-4 py-2">
              <strong>{new Date(l.taken_at).toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "America/New_York" })}</strong>
              {" "}· {l.compound} {Number(l.amount)} {l.unit}{l.site ? ` · ${l.site}` : ""}{l.notes ? ` · ${l.notes}` : ""}
            </li>
          ))}
        </ul>
      )}

      <h2 className="mt-10 font-serif text-2xl font-bold">Add to chart</h2>
      <div className="mt-3"><ItemForm member={id} /></div>

      {items.length > 0 && <h2 className="mt-10 font-serif text-2xl font-bold">Edit</h2>}
      <div className="mt-3 space-y-6">
        {items.map((p) => (
          <div key={p.id}>
            <ItemForm member={id} item={p} />
            <div className="mt-2 flex flex-wrap gap-2">
              <form action={startNewVial}><input type="hidden" name="member_id" value={id} /><input type="hidden" name="id" value={p.id} />
                <button className="btn btn-ghost min-h-[36px] text-sm">Started a new {p.compound} vial today</button></form>
              <form action={deletePlanItem}><input type="hidden" name="member_id" value={id} /><input type="hidden" name="id" value={p.id} />
                <button className="btn btn-ghost min-h-[36px] text-sm text-red-700">Remove {p.compound}</button></form>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
