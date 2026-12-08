"use client";
import { useEffect, useState } from "react";
import { logDose, startVial } from "./actions";

type Item = { id: number; compound: string; vial_mg: number; dose: number; dose_unit: "mcg" | "mg"; units: number; lastTaken: string | null; nextDue: string | null };

function localNow() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

export default function DoseLogger({ item }: { item: Item }) {
  const [when, setWhen] = useState("");
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  useEffect(() => { setWhen(localNow()); }, []);
  const today = when.slice(0, 10);

  return (
    <div className="rounded-2xl border border-line bg-white p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-serif text-xl font-bold">{item.compound} <span className="text-sm font-normal text-muted">{Number(item.vial_mg)}mg vial</span></h3>
        <p className="text-sm">Plan: <strong>{Number(item.dose)} {item.dose_unit}</strong> = <strong className="text-violet">{item.units} units</strong></p>
      </div>
      <p className="mt-1 text-sm text-muted">Last logged: {item.lastTaken ?? "never"}{item.nextDue ? ` · Next due: ${item.nextDue}` : ""}</p>

      <form
        action={async (fd) => { await logDose(fd); setSaved(true); setTimeout(() => setSaved(false), 2500); setWhen(localNow()); }}
        className="mt-3 grid gap-2 sm:grid-cols-[1fr_120px_90px_auto] sm:items-end"
      >
        <input type="hidden" name="plan_item_id" value={item.id} />
        <input type="hidden" name="taken_at" value={when ? new Date(when).toISOString() : ""} />
        <div><label htmlFor={`w-${item.id}`} className="text-sm">When</label>
          <input id={`w-${item.id}`} type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} className="input mt-1" required /></div>
        <div><label htmlFor={`a-${item.id}`} className="text-sm">Amount</label>
          <input id={`a-${item.id}`} name="amount" type="number" step="any" min="0" defaultValue={Number(item.dose)} className="input mt-1" required /></div>
        <div><label htmlFor={`u-${item.id}`} className="text-sm">Unit</label>
          <select id={`u-${item.id}`} name="unit" defaultValue={item.dose_unit} className="input mt-1"><option value="mg">mg</option><option value="mcg">mcg</option></select></div>
        <button className="btn">{saved ? "Logged ✓" : "Log it"}</button>
        {open && (
          <>
            <div><label htmlFor={`s-${item.id}`} className="text-sm">Site (optional)</label>
              <select id={`s-${item.id}`} name="site" className="input mt-1" defaultValue="">
                <option value="">—</option><option>Belly left</option><option>Belly right</option><option>Thigh left</option><option>Thigh right</option><option>Arm left</option><option>Arm right</option>
              </select></div>
            <div className="sm:col-span-3"><label htmlFor={`n-${item.id}`} className="text-sm">Notes (optional)</label>
              <input id={`n-${item.id}`} name="notes" placeholder="How you felt, side effects, weight…" className="input mt-1" /></div>
          </>
        )}
      </form>
      <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
        {!open && <button type="button" className="text-violet underline" onClick={() => setOpen(true)}>Add site or notes</button>}
        <form action={startVial} className="flex items-center gap-2">
          <input type="hidden" name="id" value={item.id} />
          <input type="hidden" name="date" value={today} />
          <button className="text-violet underline">I opened a new vial today</button>
        </form>
      </div>
    </div>
  );
}
