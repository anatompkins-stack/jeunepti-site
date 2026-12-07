import type { Metadata } from "next";
import Link from "next/link";
import Calculator from "./Calculator";
import { DISCLAIMER } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Peptide Reconstitution Calculator — Jeunepti Peptide",
  description: "Convert vial strength, bacteriostatic water and amount per draw into concentration, volume and insulin-syringe units.",
};

const EXAMPLES = [
  { vial: 5, water: 2, amt: "500 mcg", amtMg: 0.5 },
  { vial: 10, water: 2, amt: "1 mg", amtMg: 1 },
  { vial: 10, water: 3, amt: "250 mcg", amtMg: 0.25 },
  { vial: 20, water: 2, amt: "2 mg", amtMg: 2 },
  { vial: 100, water: 5, amt: "2 mg", amtMg: 2 },
];

const FAQ = [
  { q: "How do I work out how many units to draw?", a: "Divide the peptide in the vial (mg) by the water you added (mL) to get the concentration. Divide the amount you want by the concentration to get the volume in mL. On a U-100 syringe, multiply mL by 100 to get units." },
  { q: "How much bacteriostatic water should I add?", a: "The amount of water does not change how much peptide is in the vial. It only changes how concentrated it is. More water makes each unit weaker, which makes small amounts easier to measure. Less water means smaller draws. 2 mL is a common, easy-to-calculate choice for 5 to 10 mg vials." },
  { q: "What is the difference between mcg and mg?", a: "1 mg (milligram) = 1,000 mcg (micrograms). 500 mcg is 0.5 mg. Mixing these up is the most common error, so double-check the unit button." },
  { q: "What does \"units\" mean on an insulin syringe?", a: "Units are volume markings. On a U-100 syringe, 100 units = 1 mL, so 1 unit = 0.01 mL. On a U-40 syringe, 40 units = 1 mL. The units on the syringe have nothing to do with the strength of the peptide." },
  { q: "Which syringe size should I choose?", a: "Pick the smallest syringe that holds the whole draw. A 0.3 mL (30-unit) syringe has finer markings and is easier to read for small volumes than a 1 mL syringe." },
  { q: "Why does my vial say 5 mg but the certificate says something different?", a: "Each lot is tested, and the measured amount can differ slightly from the label. For the most accurate math, use the amount on the certificate of analysis for your lot." },
  { q: "How should reconstituted peptides be stored?", a: "Most lyophilized (powder) peptides are stored cold and away from light. After reconstitution, they are typically refrigerated. Check the information for your specific compound, and ask us if you are unsure." },
];

export default function CalculatorPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <p className="caps text-violet">Tools · Research use only</p>
      <h1 className="mt-2 font-serif text-4xl font-bold md:text-5xl">Peptide reconstitution calculator</h1>
      <p className="mt-4 max-w-3xl text-[1.05rem] leading-relaxed">Enter the amount of peptide in the vial, the bacteriostatic water you added and the amount you want per draw. The calculator shows the concentration, the volume, and exactly where to draw to on your syringe.</p>

      <div className="mt-8"><Calculator /></div>

      <section className="mt-14 max-w-3xl">
        <h2 className="font-serif text-3xl font-bold">The math</h2>
        <ol className="mt-4 space-y-3 text-[1.05rem]">
          <li><strong>1. Find the concentration.</strong> Peptide in vial (mg) ÷ water (mL) = mg per mL.</li>
          <li><strong>2. Find the volume.</strong> Amount per draw (mg) ÷ concentration (mg/mL) = mL to draw.</li>
          <li><strong>3. Convert to units.</strong> On a U-100 syringe, mL × 100 = units.</li>
        </ol>
        <p className="card mt-4 font-semibold">Units (U-100) = amount (mg) × water (mL) × 100 ÷ vial (mg)</p>
      </section>

      <section className="mt-14">
        <h2 className="font-serif text-3xl font-bold">Worked examples (U-100 syringe)</h2>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[640px] text-left">
            <thead className="bg-lilac text-sm">
              <tr>{["Vial", "Water", "Amount per draw", "Concentration", "Volume", "Units", "Draws per vial"].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
            </thead>
            <tbody>
              {EXAMPLES.map((e) => {
                const conc = e.vial / e.water, vol = e.amtMg / conc;
                return (
                  <tr key={`${e.vial}-${e.water}-${e.amt}`} className="border-t border-line">
                    <td className="px-4 py-3">{e.vial} mg</td>
                    <td className="px-4 py-3">{e.water} mL</td>
                    <td className="px-4 py-3">{e.amt}</td>
                    <td className="px-4 py-3">{Number(conc.toFixed(2))} mg/mL</td>
                    <td className="px-4 py-3">{Number(vol.toFixed(3))} mL</td>
                    <td className="px-4 py-3 font-bold text-violet">{Number((vol * 100).toFixed(1))}</td>
                    <td className="px-4 py-3">{Math.floor(e.vial / e.amtMg)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-14">
        <h2 className="font-serif text-3xl font-bold">U-100 vs U-40 syringes</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="card">
            <h3 className="font-serif text-xl font-bold">U-100 (most common)</h3>
            <p className="mt-2">100 units = 1 mL, so <strong>1 unit = 0.01 mL</strong>. Sold as 1 mL (100 units), 0.5 mL (50 units) and 0.3 mL (30 units). The calculator defaults to this type.</p>
          </div>
          <div className="card">
            <h3 className="font-serif text-xl font-bold">U-40</h3>
            <p className="mt-2">40 units = 1 mL, so <strong>1 unit = 0.025 mL</strong>. Mostly used in veterinary medicine. Reading a U-40 syringe as if it were U-100 gives a draw 2.5 times too large, so always check the label.</p>
          </div>
        </div>
      </section>

      <section className="mt-14 max-w-3xl">
        <h2 className="font-serif text-3xl font-bold">Questions</h2>
        <div className="mt-4 space-y-2">
          {FAQ.map((f) => (
            <details key={f.q} className="rounded-xl border border-line bg-white px-4 py-3">
              <summary className="cursor-pointer font-semibold">{f.q}</summary>
              <p className="mt-2 leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mt-14 max-w-3xl">
        <div className="card">
          <h2 className="font-serif text-2xl font-bold">Learn about each compound</h2>
          <p className="mt-2">Our Peptide Library explains what each compound is, what it is studied for and how strong the research is.</p>
          <Link href="/library" className="btn mt-4">Open the Peptide Library</Link>
        </div>
        <p className="mt-6 text-sm text-muted">This calculator performs unit conversions only. It does not recommend any amount, and results depend on the numbers you enter. Confirm the peptide amount against the certificate of analysis for your lot. {DISCLAIMER}</p>
      </section>
    </div>
  );
}
