import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentMember } from "@/lib/supabase/server";
import { setStatus, setGroup, saveNotes, addCode, toggleCode } from "./actions";

type Profile = { id: string; email: string; full_name: string | null; phone: string | null; city_state: string | null;
  referred_by: string | null; signup_code: string | null; status: string; role: string; pricing_group: string; notes: string | null; created_at: string };
type Code = { code: string; percent: number; max_uses: number | null; uses: number; expires_at: string | null; active: boolean };

export default async function Admin() {
  const { supabase, profile } = await getCurrentMember();
  if (profile?.role !== "admin") redirect("/");
  const { data: people } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
  const { data: codes } = await supabase.from("discount_codes").select("*").order("created_at");
  const list = (people ?? []) as Profile[];
  const groups: [string, string][] = [["pending", "Waiting for approval"], ["approved", "Approved members"], ["declined", "Declined"]];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="caps text-violet">Admin</p>
      <h1 className="mt-2 font-serif text-4xl font-bold">Members</h1>
      <div className="mt-4 flex flex-wrap gap-2"><Link href="/admin/orders" className="btn">View orders</Link><Link href="/admin/plans" className="btn">Member charts</Link></div>
      {groups.map(([st, label]) => {
        const rows = list.filter((p) => p.status === st);
        return (
          <section key={st} className="mt-8">
            <h2 className="font-serif text-2xl font-bold">{label} ({rows.length})</h2>
            <div className="mt-3 space-y-3">
              {rows.map((p) => (
                <div key={p.id} className="card">
                  <div className="flex flex-wrap justify-between gap-2">
                    <div>
                      <p className="font-semibold"><Link href={`/admin/members/${p.id}`} className="underline decoration-line hover:text-violet">{p.full_name || "(no name)"}</Link> {p.role === "admin" && <span className="caps text-gold">admin</span>}</p>
                      <p className="text-sm text-muted">{p.email} · {p.phone} · {p.city_state}</p>
                      <p className="text-sm text-muted">Referred by: {p.referred_by || "—"} · Code: {p.signup_code || "—"} · Joined {new Date(p.created_at).toLocaleDateString()}</p>
                    </div>
                    <div className="flex flex-wrap items-start gap-2">
                      {st !== "approved" && (
                        <form action={setStatus}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="status" value="approved" /><button className="btn">Approve</button></form>
                      )}
                      {st !== "declined" && p.role !== "admin" && (
                        <form action={setStatus}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="status" value="declined" /><button className="btn btn-ghost">Decline</button></form>
                      )}
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-3">
                    <form action={setGroup} className="flex items-center gap-2">
                      <input type="hidden" name="id" value={p.id} />
                      <label htmlFor={`g-${p.id}`}>Pricing</label>
                      <select id={`g-${p.id}`} name="pricing_group" defaultValue={p.pricing_group} className="input w-auto">
                        <option value="standard">Standard (10% off 3+ vials)</option>
                        <option value="family">Family &amp; Friends (25% off)</option>
                      </select>
                      <button className="btn btn-ghost">Save</button>
                    </form>
                    <form action={saveNotes} className="flex flex-1 items-center gap-2">
                      <input type="hidden" name="id" value={p.id} />
                      <label htmlFor={`n-${p.id}`} className="sr-only">Notes</label>
                      <input id={`n-${p.id}`} name="notes" defaultValue={p.notes ?? ""} placeholder="Private notes" className="input" />
                      <button className="btn btn-ghost">Save</button>
                    </form>
                  </div>
                </div>
              ))}
              {rows.length === 0 && <p className="text-muted">No one here yet.</p>}
            </div>
          </section>
        );
      })}

      <section className="mt-12">
        <h2 className="font-serif text-2xl font-bold">Family &amp; Friends codes</h2>
        <div className="mt-3 space-y-2">
          {((codes ?? []) as Code[]).map((c) => (
            <div key={c.code} className="card flex flex-wrap items-center justify-between gap-2">
              <p><strong>{c.code}</strong> · {c.percent}% off · used {c.uses}{c.max_uses ? ` of ${c.max_uses}` : ""} times
                {c.expires_at ? ` · ends ${new Date(c.expires_at).toLocaleDateString()}` : ""} · {c.active ? "On" : "Off"}</p>
              <form action={toggleCode}><input type="hidden" name="code" value={c.code} /><input type="hidden" name="active" value={String(!c.active)} />
                <button className="btn btn-ghost">{c.active ? "Turn off" : "Turn on"}</button></form>
            </div>
          ))}
        </div>
        <form action={addCode} className="card mt-4 grid gap-3 md:grid-cols-5 md:items-end">
          <div><label htmlFor="code">New code</label><input id="code" name="code" required className="input mt-1" placeholder="FAMILY25" /></div>
          <div><label htmlFor="percent">Discount %</label><input id="percent" name="percent" type="number" defaultValue={25} className="input mt-1" /></div>
          <div><label htmlFor="max_uses">Max uses</label><input id="max_uses" name="max_uses" type="number" placeholder="Unlimited" className="input mt-1" /></div>
          <div><label htmlFor="expires_at">Ends on</label><input id="expires_at" name="expires_at" type="date" className="input mt-1" /></div>
          <button className="btn">Add code</button>
        </form>
      </section>
    </div>
  );
}
