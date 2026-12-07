import Link from "next/link";
import { DISCLAIMER } from "@/lib/brand";

export default function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line bg-lilac">
      <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-muted">
        <p className="caps mb-3 text-violet">A healthier, brighter tomorrow</p>
        <p className="mb-4 max-w-3xl text-ink">{DISCLAIMER}</p>
        <div className="flex flex-wrap gap-4">
          <Link href="/library">Peptide Library</Link>
          <Link href="/calculator">Calculator</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/contact">Contact</Link>
          <span>© 2026 Jeunepti Peptide</span>
        </div>
      </div>
    </footer>
  );
}
