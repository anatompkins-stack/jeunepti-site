import Link from "next/link";
import Image from "next/image";
import { getCurrentMember } from "@/lib/supabase/server";
import CartLink from "./CartLink";

export default async function SiteHeader() {
  let profile: { status: string; role: string } | null = null;
  try {
    profile = (await getCurrentMember()).profile;
  } catch {
    profile = null;
  }
  const approved = profile?.status === "approved";
  return (
    <header className="border-b border-line bg-white">
      <div className="stripe" />
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2" aria-label="Jeunepti Peptide home">
          <Image src="/brand/emblem.png" alt="" width={44} height={54} priority />
          <Image src="/brand/wordmark.png" alt="Jeunepti Peptide" width={150} height={61} priority />
        </Link>
        <nav className="flex flex-wrap items-center gap-4 text-sm font-medium">
          <Link href="/library" className="hover:text-violet">Peptide Library</Link>
          <Link href="/calculator" className="hover:text-violet">Calculator</Link>
          <Link href="/about" className="hover:text-violet">About</Link>
          <Link href="/faq" className="hover:text-violet">FAQ</Link>
          {approved && <Link href="/catalog" className="hover:text-violet">Catalog</Link>}
          {approved && <Link href="/account" className="hover:text-violet">My account</Link>}
          {approved && <CartLink />}
          {profile?.role === "admin" && <Link href="/admin" className="hover:text-violet">Admin</Link>}
          {profile ? (
            <form action="/auth/signout" method="post">
              <button className="btn btn-ghost" type="submit">Log out</button>
            </form>
          ) : (
            <>
              <Link href="/login" className="hover:text-violet">Log in</Link>
              <Link href="/signup" className="btn">Request access</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
