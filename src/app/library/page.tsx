import type { Metadata } from "next";
import { SECTIONS, TAG_INFO, type Tag } from "@/lib/library";
import { DISCLAIMER } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Peptide Library — Jeunepti Peptide",
  description: "A plain-English guide to every compound in our catalog: what it is, what it is studied for, and how strong the research is.",
};

const TAG_STYLE: Record<Tag, string> = {
  "Clinically established": "bg-violet text-white",
  "Human research": "bg-[#EFE9FF] text-violet border border-violet",
  "Early-stage research": "bg-[#FBF4E2] text-ink border border-[#D9B66A]",
};

function TagPill({ tag }: { tag: Tag }) {
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${TAG_STYLE[tag]}`}>{tag}</span>;
}

export default function Library() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <p className="caps text-violet">Education</p>
      <h1 className="mt-2 font-serif text-4xl font-bold md:text-5xl">Peptides: a guide to every compound in our catalog</h1>
      <div className="mt-6 space-y-4 text-[1.05rem] leading-relaxed">
        <p>Peptides are one of the most exciting areas of modern wellness research, and one of the most misunderstood. This page explains what peptides are, then gives an honest overview of every compound we carry: what it is studied for and how strong the science behind it is today.</p>
        <p>We&apos;d rather you understand what you&apos;re buying than sell you a mystery vial.</p>
      </div>

      <p className="mt-6 rounded-xl border border-line bg-lilac px-4 py-3 text-sm">{DISCLAIMER}</p>

      <nav aria-label="Library sections" className="mt-8 flex flex-wrap gap-2 text-sm">
        <a href="#what" className="btn btn-ghost min-h-[36px] px-3">What are peptides?</a>
        <a href="#tags" className="btn btn-ghost min-h-[36px] px-3">Research tags</a>
        {SECTIONS.map((s) => <a key={s.id} href={`#${s.id}`} className="btn btn-ghost min-h-[36px] px-3">{s.title.replace(" Peptides", "")}</a>)}
      </nav>

      <section id="what" className="mt-12 scroll-mt-6 space-y-4 text-[1.05rem] leading-relaxed">
        <h2 className="font-serif text-3xl font-bold">First: what are peptides?</h2>
        <p><strong>Peptides are short chains of amino acids</strong>, the same building blocks that make up protein. A protein can be hundreds or thousands of amino acids long; a peptide is typically two to fifty.</p>
        <p>That small size is the point. Peptides are <strong>signaling molecules</strong>. The body makes thousands of them and uses them to carry instructions between cells: to repair tissue, release growth hormone, regulate mood and alertness, or mobilize the immune system. Insulin, oxytocin and glutathione are all peptides the body makes naturally.</p>
        <p>Because they are short, they are also <strong>highly specific</strong>. A peptide binds to a narrow set of receptors and does one job, rather than acting broadly across the body. They also break down into ordinary amino acids.</p>
        <p>The research interest follows from that: if the body uses a peptide to run a process, studying more of that peptide is a way to study that process. Some of these compounds have gone through Phase 3 trials and become prescription drugs. Others are years behind, still in animal studies.</p>
        <p><strong>One distinction worth knowing:</strong> some peptides are &quot;endogenous,&quot; meaning the body already makes them. Others are synthetic analogs, engineered to last longer or act more strongly than the natural version. Both kinds are listed below.</p>
      </section>

      <section id="tags" className="mt-12 scroll-mt-6">
        <h2 className="font-serif text-3xl font-bold">How to read the research tags</h2>
        <p className="mt-3 text-[1.05rem]">Every compound carries a tag. We keep them honest, because a catalog that calls everything &quot;clinically proven&quot; is useless.</p>
        <ul className="mt-4 space-y-3">
          {TAG_INFO.map((t) => (
            <li key={t.tag} className="flex flex-col gap-1 sm:flex-row sm:items-start sm:gap-3">
              <span className="shrink-0"><TagPill tag={t.tag} /></span>
              <span>{t.text}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[1.05rem]">Early-stage isn&apos;t a knock. It&apos;s where every drug starts.</p>
      </section>

      {SECTIONS.map((s) => (
        <section key={s.id} id={s.id} className="mt-12 scroll-mt-6">
          <h2 className="border-b border-[#D9B66A] pb-1 font-serif text-3xl font-bold">{s.title}</h2>
          {s.intro && <p className="mt-3 text-[1.05rem]">{s.intro}</p>}
          <div className="mt-4 space-y-3">
            {s.entries.map((e) => (
              <article key={e.name} className="rounded-2xl border border-line bg-white p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="mr-1 font-serif text-xl font-bold">{e.name}</h3>
                  {e.tags.map((t) => <TagPill key={t} tag={t} />)}
                </div>
                <p className="mt-2 leading-relaxed">{e.text}</p>
              </article>
            ))}
          </div>
        </section>
      ))}

      <section className="mt-12 space-y-4 text-[1.05rem] leading-relaxed">
        <h2 className="font-serif text-3xl font-bold">A closing note on the science</h2>
        <p>Every compound here sits somewhere between &quot;prescription drug with Phase 3 trials&quot; and &quot;promising early animal data.&quot; Both are worth understanding. What matters is knowing which is which, and buying from a source that provides a third-party certificate of analysis for every lot.</p>
        <p>Peptides aren&apos;t magic. They&apos;re biology, and biology rewards the people who read.</p>
      </section>
    </div>
  );
}
