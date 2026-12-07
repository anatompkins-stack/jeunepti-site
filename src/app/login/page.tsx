"use client";
import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function Login() {
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const f = new FormData(e.currentTarget);
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: String(f.get("email")),
      password: String(f.get("password")),
    });
    setBusy(false);
    if (error) {
      if (/not confirmed/i.test(error.message)) return setError("Your account is waiting for approval. You can log in as soon as Ana approves it, or by clicking the link in your confirmation email (check junk/spam).");
      if (/invalid login/i.test(error.message)) return setError("Email or password is incorrect. Use \"Forgot password?\" to reset it.");
      return setError(error.message);
    }
    window.location.href = "/catalog";
  }

  async function reset() {
    const email = (document.getElementById("email") as HTMLInputElement).value;
    if (!email) return setError("Type your email first, then tap Forgot password.");
    const supabase = createClient();
    await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/auth/callback?next=/account` });
    setInfo("If that email has an account, a reset link is on its way.");
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="font-serif text-4xl font-bold">Member log in</h1>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div><label htmlFor="email">Email</label><input id="email" name="email" type="email" required className="input mt-1" /></div>
        <div><label htmlFor="password">Password</label><input id="password" name="password" type="password" required className="input mt-1" /></div>
        {error && <p className="text-red-700" role="alert">{error}</p>}
        {info && <p className="text-violet">{info}</p>}
        <button className="btn w-full" disabled={busy}>{busy ? "Logging in…" : "Log in"}</button>
        <div className="flex justify-between text-sm">
          <button type="button" onClick={reset} className="text-violet underline">Forgot password?</button>
          <Link href="/signup" className="text-violet underline">Request access</Link>
        </div>
      </form>
    </div>
  );
}
