import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Jeunepti Peptide — Science for a brighter you",
  description: "Members-only research peptide catalog and educational library.",
};

function HeaderFallback() {
  return (
    <header className="border-b border-line bg-white">
      <div className="stripe" />
      <div className="mx-auto h-[78px] max-w-6xl px-4" />
    </header>
  );
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <Suspense fallback={<HeaderFallback />}>
          <SiteHeader />
        </Suspense>
        <main>
          <Suspense fallback={<p className="mx-auto max-w-6xl px-4 py-16 text-muted">Loading…</p>}>{children}</Suspense>
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
