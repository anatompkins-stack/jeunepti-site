export const FREQ: Record<string, { label: string; perWeek: number }> = {
  daily: { label: "Every day", perWeek: 7 },
  "6x_week": { label: "6 days a week", perWeek: 6 },
  "5x_week": { label: "5 days a week", perWeek: 5 },
  eod: { label: "Every other day", perWeek: 3.5 },
  "3x_week": { label: "3 times a week", perWeek: 3 },
  "2x_week": { label: "2 times a week", perWeek: 2 },
  weekly: { label: "Once a week", perWeek: 1 },
  every_10_days: { label: "Every 10 days", perWeek: 0.7 },
  every_2_weeks: { label: "Every 2 weeks", perWeek: 0.5 },
};

export type PlanItem = {
  id: number; member_id: string; compound: string; vial_mg: number; water_ml: number;
  dose: number; dose_unit: "mcg" | "mg"; frequency: string; timing: string | null;
  vial_started: string | null; vials_on_hand: number; active: boolean; notes: string | null;
};

export function planMath(p: PlanItem) {
  const vial = Number(p.vial_mg), water = Number(p.water_ml), dose = Number(p.dose);
  const doseMg = p.dose_unit === "mcg" ? dose / 1000 : dose;
  const conc = vial / water;
  const ml = doseMg / conc;
  const units = ml * 100;
  const draws = Math.floor(vial / doseMg + 1e-9);
  const perWeek = FREQ[p.frequency]?.perWeek ?? 1;
  const weeksPerVial = draws / perWeek;
  let runOut: Date | null = null;
  if (p.vial_started) {
    const start = new Date(p.vial_started + "T12:00:00");
    // current vial plus any unopened vials on hand
    runOut = new Date(start.getTime() + weeksPerVial * (1 + Number(p.vials_on_hand || 0)) * 7 * 86400000);
  }
  const daysLeft = runOut ? Math.round((runOut.getTime() - Date.now()) / 86400000) : null;
  return { conc, ml, units, draws, weeksPerVial, runOut, daysLeft, doseMg };
}

export const fmtNum = (n: number, d = 2) => (Number.isFinite(n) ? Number(n.toFixed(d)).toLocaleString("en-US") : "—");
export const fmtDose = (p: PlanItem) => `${fmtNum(Number(p.dose), 3)} ${p.dose_unit}`;
export const fmtDate = (d: Date | null) => (d ? d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—");

export function statusOf(daysLeft: number | null) {
  if (daysLeft === null) return { label: "Start date not set", cls: "bg-gray-100 text-muted" };
  if (daysLeft < 0) return { label: "Ran out", cls: "bg-red-100 text-red-800" };
  if (daysLeft <= 10) return { label: `Reorder — ${daysLeft} days left`, cls: "bg-amber-100 text-amber-900" };
  return { label: `${daysLeft} days left`, cls: "bg-green-100 text-green-900" };
}
