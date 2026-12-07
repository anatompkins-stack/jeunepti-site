export default function Page({ eyebrow, title, children }: { eyebrow?: string; title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      {eyebrow && <p className="caps text-violet">{eyebrow}</p>}
      <h1 className="mt-2 font-serif text-4xl font-bold md:text-5xl">{title}</h1>
      <div className="mt-6 space-y-4 text-[1.05rem] leading-relaxed">{children}</div>
    </div>
  );
}
