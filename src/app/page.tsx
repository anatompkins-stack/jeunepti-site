import Image from "next/image";
import Link from "next/link";

const trust = [
  { t: "Third-party tested", d: "Every batch comes with a certificate of analysis you can check." },
  { t: "Careful handling", d: "Stored and packed properly, shipped fast with tracking." },
  { t: "Personal service", d: "A real person reviews every member and every order." },
];

export default function Home() {
  return (
    <>
      <section className="bg-gradient-to-b from-lilac to-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2">
          <div>
            <p className="caps text-violet">Science for a brighter you</p>
            <h1 className="mt-3 font-serif text-5xl font-bold leading-tight text-ink md:text-6xl">
              A members-only research peptide collection
            </h1>
            <p className="mt-5 max-w-lg text-lg text-muted">
              Jeunepti is a private, invitation-style membership. Request access, and once you&apos;re
              approved you&apos;ll see our full catalog, member pricing and ordering.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/signup" className="btn">Request access</Link>
              <Link href="/library" className="btn btn-ghost">Explore the Peptide Library</Link>
            </div>
          </div>
          <div className="flex justify-center">
            <Image src="/brand/emblem.png" alt="" width={260} height={316} className="drop-shadow-sm" />
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-4 md:grid-cols-3">
          {trust.map((x) => (
            <div key={x.t} className="card">
              <h2 className="font-serif text-2xl font-bold">{x.t}</h2>
              <p className="mt-2 text-muted">{x.d}</p>
            </div>
          ))}
        </div>
        <div className="card mt-8 text-center">
          <h2 className="font-serif text-3xl font-bold">How membership works</h2>
          <ol className="mx-auto mt-4 grid max-w-3xl gap-3 text-left md:grid-cols-3">
            <li><span className="caps text-gold">01</span><p>Request access with your details.</p></li>
            <li><span className="caps text-gold">02</span><p>We review and approve your membership.</p></li>
            <li><span className="caps text-gold">03</span><p>Log in to see the catalog and place orders.</p></li>
          </ol>
        </div>
      </section>
    </>
  );
}
