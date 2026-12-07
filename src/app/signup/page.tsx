"use client";
import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { DISCLAIMER } from "@/lib/brand";

export default function Signup() {
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const f = new FormData(e.currentTarget);
    if (!f.get("age") || !f.get("terms")) {
      setError("Please confirm you are 21 or older and accept the terms.");
      return;
    }
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email: String(f.get("email")),
      password: String(f.get("password")),
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        data: {
          full_name: f.get("full_name"),
          phone: f.get("phone"),
          city_state: f.get("city_state"),
          referred_by: f.get("referred_by"),
          signup_code: f.get("signup_code"),
        },
      },
    });
    setBusy(false);
    if (error) setError(error.message);
    else setDone(true);
  }

  if (done)
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-serif text-4xl font-bold">Thank you!</h1>
        <p className="mt-4 text-muted">Your request has been sent. You&apos;ll be able to log in as soon as it&apos;s approved. We also sent a confirmation email (check junk or spam); clicking it is optional.</p>
      </div>
    );

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <p className="caps text-violet">Membership</p>
      <h1 className="mt-2 font-serif text-4xl font-bold">Request access</h1>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        {[
          ["full_name", "Full name", "text", true],
          ["email", "Email", "email", true],
          ["phone", "Phone", "tel", true],
          ["city_state", "City and state", "text", true],
          ["referred_by", "Who referred you?", "text", false],
          ["password", "Create a password (8+ characters)", "password", true],
          ["signup_code", "Family & Friends code (optional)", "text", false],
        ].map(([name, label, type, req]) => (
          <div key={name as string}>
            <label htmlFor={name as string}>{label as string}</label>
            <input id={name as string} name={name as string} type={type as string} required={req as boolean}
              minLength={name === "password" ? 8 : undefined} className="input mt-1" />
          </div>
        ))}
        <label className="flex items-start gap-2"><input type="checkbox" name="age" className="mt-1 h-5 w-5" /> I am 21 or older.</label>
        <label className="flex items-start gap-2"><input type="checkbox" name="terms" className="mt-1 h-5 w-5" />
          <span>I agree to the <Link href="/terms" className="text-violet underline">Terms</Link> and understand: {DISCLAIMER}</span></label>
        {error && <p className="text-red-700" role="alert">{error}</p>}
        <button className="btn w-full" disabled={busy}>{busy ? "Sending…" : "Request access"}</button>
        <p className="text-sm text-muted">Already a member? <Link href="/login" className="text-violet underline">Log in</Link></p>
      </form>
    </div>
  );
}
