import { FREQ, planMath, fmtNum, fmtDose, fmtDate, statusOf, type PlanItem } from "@/lib/plan";

export default function PlanTable({ items, admin = false }: { items: PlanItem[]; admin?: boolean }) {
  if (items.length === 0) return <p className="text-muted">No items yet.</p>;
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-white">
      <table className="w-full min-w-[820px] text-left text-sm">
        <thead className="bg-lilac">
          <tr>
            {["Compound", "Vial", "Bac water", "Amount", "Draw", "How often", "When", "Vial started", "Supply"].map((h) => (
              <th key={h} className="px-3 py-3 font-semibold">{h}</th>
            ))}
            {admin && <th className="px-3 py-3" />}
          </tr>
        </thead>
        <tbody>
          {items.map((p) => {
            const m = planMath(p);
            const st = statusOf(m.daysLeft);
            return (
              <tr key={p.id} className={`border-t border-line align-top ${p.active ? "" : "opacity-50"}`}>
                <td className="px-3 py-3"><strong className="text-base">{p.compound}</strong>{!p.active && <span className="ml-1 text-xs">(paused)</span>}
                  {p.notes && <p className="mt-1 max-w-[220px] text-muted">{p.notes}</p>}</td>
                <td className="px-3 py-3">{fmtNum(Number(p.vial_mg))} mg</td>
                <td className="px-3 py-3">{fmtNum(Number(p.water_ml))} mL</td>
                <td className="px-3 py-3 font-semibold">{fmtDose(p)}</td>
                <td className="px-3 py-3"><span className="text-lg font-bold text-violet">{fmtNum(m.units, 1)} units</span><br /><span className="text-muted">{fmtNum(m.ml, 3)} mL</span></td>
                <td className="px-3 py-3">{FREQ[p.frequency]?.label}</td>
                <td className="px-3 py-3">{p.timing || "—"}</td>
                <td className="px-3 py-3">{p.vial_started ? fmtDate(new Date(p.vial_started + "T12:00:00")) : "—"}<br />
                  <span className="text-muted">{m.draws} draws · ~{fmtNum(m.weeksPerVial, 1)} wks/vial</span></td>
                <td className="px-3 py-3">
                  <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${st.cls}`}>{st.label}</span>
                  <p className="mt-1 text-muted">{p.vials_on_hand} extra vial{p.vials_on_hand === 1 ? "" : "s"}{m.runOut ? ` · out ~${fmtDate(m.runOut)}` : ""}</p>
                </td>
                {admin && <td className="px-3 py-3"><a href={`#edit-${p.id}`} className="text-violet underline">Edit</a></td>}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
