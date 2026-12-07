"use client";
import { useEffect, useState } from "react";

const PRESETS: { label: string; mg: number }[] = [
  { label: "Retatrutide 5mg", mg: 5 },
  { label: "Retatrutide 10mg", mg: 10 },
  { label: "Retatrutide 20mg", mg: 20 },
  { label: "Tirzepatide 10mg", mg: 10 },
  { label: "Semaglutide 10mg", mg: 10 },
  { label: "Tesamorelin 5mg", mg: 5 },
  { label: "Sermorelin 5mg", mg: 5 },
  { label: "CJC-1295 + Ipamorelin 10mg", mg: 10 },
  { label: "BPC-157 10mg", mg: 10 },
  { label: "TB-500 10mg", mg: 10 },
  { label: "Wolverine (BPC + TB) 10mg", mg: 10 },
  { label: "GHK-Cu 100mg", mg: 100 },
  { label: "MOTS-c 40mg", mg: 40 },
  { label: "NAD+ 500mg", mg: 500 },
  { label: "Semax 10mg", mg: 10 },
  { label: "Epitalon 10mg", mg: 10 },
  { label: "PT-141 10mg", mg: 10 },
];

const SYRINGES = {
  u100_1: { label: "U-100 insulin syringe, 1 mL (100 units)", perMl: 100, maxUnits: 100, ml: 1 },
  u100_05: { label: "U-100 insulin syringe, 0.5 mL (50 units)", perMl: 100, maxUnits: 50, ml: 0.5 },
  u100_03: { label: "U-100 insulin syringe, 0.3 mL (30 units)", perMl: 100, maxUnits: 30, ml: 0.3 },
  u40_1: { label: "U-40 syringe, 1 mL (40 units)", perMl: 40, maxUnits: 40, ml: 1 },
  pen_3: { label: "3 mL pen cartridge (300 units)", perMl: 100, maxUnits: 300, ml: 3 },
} as const;
type SyringeKey = keyof typeof SYRINGES;

const fmt = (n: number, d = 2) => (Number.isFinite(n) ? Number(n.toFixed(d)).toLocaleString("en-US") : "—");

function Syringe({ units, max }: { units: number; max: number }) {
  // Zero mark sits by the needle (right); numbers rise toward the plunger (left), like a real insulin syringe.
  const W = 520, x0 = 40, len = 400, y = 30, h = 44;
  const xAt = (u: number) => x0 + len - (u / max) * len;
  const tip = xAt(Math.max(0, Math.min(max, units)));
  const step = max <= 50 ? 1 : max <= 100 ? 2 : 10;
  const labelEvery = max <= 30 ? 5 : max <= 100 ? 10 : 50;
  const marks: number[] = [];
  for (let u = 0; u <= max; u += step) marks.push(u);
  return (
    <svg viewBox={`0 0 ${W} 100`} className="w-full" role="img" aria-label={`Syringe filled to ${fmt(units, 1)} of ${max} units`}>
      <rect x={x0 + len} y={y + h / 2 - 7} width="26" height="14" rx="3" fill="#D9D4EE" />
      <line x1={x0 + len + 26} x2={W - 4} y1={y + h / 2} y2={y + h / 2} stroke="#9A93B8" strokeWidth="2" />
      <rect x={x0} y={y} width={len} height={h} rx="6" fill="#fff" stroke="#2A1F5C" strokeWidth="1.5" />
      <rect x={tip} y={y + 2} width={x0 + len - tip} height={h - 4} fill="#5A3FC9" opacity="0.3" />
      <line x1={4} x2={tip} y1={y + h / 2} y2={y + h / 2} stroke="#2A1F5C" strokeWidth="3" />
      <rect x={Math.max(4, tip - 6)} y={y + 2} width="6" height={h - 4} fill="#5A3FC9" />
      <rect x={0} y={y - 6} width="8" height={h + 12} rx="2" fill="#2A1F5C" />
      {marks.map((u) => {
        const major = u % labelEvery === 0;
        return <line key={u} x1={xAt(u)} x2={xAt(u)} y1={y} y2={y + (major ? 16 : 8)} stroke="#2A1F5C" strokeWidth={major ? 1.4 : 0.7} />;
      })}
      {marks.filter((u) => u % labelEvery === 0).map((u) => (
        <text key={`l${u}`} x={xAt(u)} y={y + h + 16} textAnchor="middle" fontSize="12" fill="#2A1F5C">{u}</text>
      ))}
    </svg>
  );
}

export default function Calculator() {
  const [ack, setAck] = useState(true);
  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem("jp-calc-ack") === "1"; } catch { /* ignore */ }
    setAck(seen);
  }, []);
  const accept = () => { try { sessionStorage.setItem("jp-calc-ack", "1"); } catch { /* ignore */ } setAck(true); };

  const [preset, setPreset] = useState("Retatrutide 5mg");
  const [mg, setMg] = useState("5");
  const [water, setWater] = useState("2");
  const [amount, setAmount] = useState("500");
  const [unit, setUnit] = useState<"mcg" | "mg">("mcg");
  const [syr, setSyr] = useState<SyringeKey>("u100_1");

  const vialMg = parseFloat(mg), waterMl = parseFloat(water), amt = parseFloat(amount);
  const amtMg = unit === "mcg" ? amt / 1000 : amt;
  const s = SYRINGES[syr];
  const conc = vialMg / waterMl; // mg per mL
  const volMl = amtMg / conc;
  const units = volMl * s.perMl;
  const mcgPerUnit = (conc * 1000) / s.perMl;
  const draws = vialMg / amtMg;
  const valid = vialMg > 0 && waterMl > 0 && amt > 0;

  return (
    <>
      {!ack && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-labelledby="ack-title">
          <div className="max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 id="ack-title" className="font-serif text-2xl font-bold">Before you use this calculator</h2>
            <p className="mt-3">This is a math tool for laboratory reconstitution. It converts vial strength, diluent volume and a target amount into a syringe reading.</p>
            <p className="mt-2">It is for educational and research purposes only. It is not medical advice, and it does not recommend any amount for human use. Always consult your doctor.</p>
            <button className="btn mt-5 w-full" onClick={accept} autoFocus>I understand, continue</button>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card space-y-4">
          <div>
            <label htmlFor="preset" className="font-medium">Peptide (preset)</label>
            <select id="preset" className="input mt-1" value={preset} onChange={(e) => {
              setPreset(e.target.value);
              const p = PRESETS.find((x) => x.label === e.target.value);
              if (p) setMg(String(p.mg));
            }}>
              {PRESETS.map((p) => <option key={p.label}>{p.label}</option>)}
              <option value="custom">Custom</option>
            </select>
          </div>
          <div>
            <label htmlFor="mg" className="font-medium">Peptide in vial (mg)</label>
            <input id="mg" type="number" inputMode="decimal" min="0" step="any" className="input mt-1" value={mg} onChange={(e) => { setMg(e.target.value); setPreset("custom"); }} />
            <p className="mt-1 text-sm text-muted">Use the amount on the vial label or the certificate of analysis.</p>
          </div>
          <div>
            <label htmlFor="water" className="font-medium">Bacteriostatic water added (mL)</label>
            <input id="water" type="number" inputMode="decimal" min="0" step="any" className="input mt-1" value={water} onChange={(e) => setWater(e.target.value)} />
            <div className="mt-2 flex flex-wrap gap-2">
              {["1", "2", "3", "5"].map((v) => (
                <button key={v} type="button" onClick={() => setWater(v)} className={`btn min-h-[32px] px-3 text-sm ${water === v ? "" : "btn-ghost"}`}>{v} mL</button>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor="amt" className="font-medium">Amount per draw</label>
            <div className="mt-1 flex gap-2">
              <input id="amt" type="number" inputMode="decimal" min="0" step="any" className="input min-w-0 flex-1" value={amount} onChange={(e) => setAmount(e.target.value)} />
              <div className="flex shrink-0 overflow-hidden rounded-[10px] border border-line" role="group" aria-label="Unit">
                {(["mcg", "mg"] as const).map((u) => (
                  <button key={u} type="button" aria-pressed={unit === u} onClick={() => setUnit(u)}
                    className={`px-4 font-semibold ${unit === u ? "bg-violet text-white" : "bg-white text-violet"}`}>{u}</button>
                ))}
              </div>
            </div>
            <p className="mt-1 text-sm text-muted">1 mg = 1,000 mcg</p>
          </div>
          <div>
            <label htmlFor="syr" className="font-medium">Syringe</label>
            <select id="syr" className="input mt-1" value={syr} onChange={(e) => setSyr(e.target.value as SyringeKey)}>
              {(Object.keys(SYRINGES) as SyringeKey[]).map((k) => <option key={k} value={k}>{SYRINGES[k].label}</option>)}
            </select>
          </div>
        </div>

        <div className="rounded-2xl border-2 border-violet bg-white p-5" aria-live="polite">
          <p className="caps text-violet">Draw this</p>
          {valid ? (
            <>
              <p className="mt-1 font-serif text-5xl font-bold text-ink">{fmt(units, 1)} units</p>
              <p className="mt-1 text-muted">{fmt(volMl, 3)} mL on a {s.label.split(",")[0]}</p>
              <div className="mt-4"><Syringe units={Math.min(units, s.maxUnits)} max={s.maxUnits} /></div>
              {units > s.maxUnits && <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm">That is more than this syringe holds ({s.maxUnits} units). Use a larger syringe or add less water.</p>}
              {units > 0 && units < 2 && <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm">Under 2 units is hard to measure accurately. Adding more water makes each unit weaker and easier to read.</p>}
              <dl className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-lilac p-3"><dt className="text-sm text-muted">Concentration</dt><dd className="text-xl font-bold">{fmt(conc, 3)} mg/mL</dd></div>
                <div className="rounded-xl bg-lilac p-3"><dt className="text-sm text-muted">Per unit</dt><dd className="text-xl font-bold">{fmt(mcgPerUnit, 1)} mcg</dd></div>
                <div className="rounded-xl bg-lilac p-3"><dt className="text-sm text-muted">Volume per draw</dt><dd className="text-xl font-bold">{fmt(volMl, 3)} mL</dd></div>
                <div className="rounded-xl bg-lilac p-3"><dt className="text-sm text-muted">Draws per vial</dt><dd className="text-xl font-bold">{fmt(Math.floor(draws + 1e-9), 0)}</dd></div>
              </dl>
            </>
          ) : (
            <p className="mt-3 text-muted">Enter the vial amount, water and amount per draw to see the result.</p>
          )}
        </div>
      </div>
    </>
  );
}
