"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [confirmationError, setConfirmationError] = useState(false);
  useEffect(() => { setConfirmationError(new URLSearchParams(window.location.search).get("error") === "confirmation"); }, []);
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(""); setMessage("");
    try {
      const supabase = createClient();
      if (mode === "signup") {
        const { data, error: authError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
        });
        if (authError) throw authError;
        if (data.session) {
          router.push("/");
          router.refresh();
        } else {
          setMessage("Account created. Check your email to confirm your address, then sign in.");
        }
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (authError) throw authError;
        router.push("/");
        router.refresh();
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to complete sign-in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const notConfigured = !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  return <main className="auth-shell">
    <section className="auth-card">
      <Link className="auth-brand" href="/"> <span className="brand-mark">o</span> oneworld<span className="brand-dot">.</span></Link>
      <span className="eyebrow">YOUR SPACE, YOUR WAY</span>
      <h1>{mode === "signin" ? "Welcome back." : "Create your space."}</h1>
      <p className="auth-intro">One account for your everyday tools, learning and personal plans.</p>
      {confirmationError && <p className="auth-error">That confirmation link could not be completed. Please request a fresh email and try again.</p>}
      {notConfigured ? <div className="auth-setup"><strong>Account sign-in is ready to configure.</strong><p>Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to your deployment environment, then redeploy. No account data is collected before setup.</p></div> : <>
        <form className="auth-form" onSubmit={submit}>
          <label>Email address<input type="email" autoComplete="email" required maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></label>
          <label>Password<input type="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} minLength={8} maxLength={128} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" /></label>
          <button disabled={busy}>{busy ? "Please wait…" : mode === "signin" ? "Sign in securely ↗" : "Create account ↗"}</button>
        </form>
        {error && <p className="auth-error" role="alert">{error}</p>}
        {message && <p className="auth-success" role="status">{message}</p>}
        <p className="auth-switch">{mode === "signin" ? "New to ONEWORLD?" : "Already have an account?"} <button onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setError(""); setMessage(""); }}>{mode === "signin" ? "Create an account" : "Sign in"}</button></p>
      </>}
      <p className="auth-footnote">Your password is handled by Supabase Auth. Never share passwords or one-time codes with anyone.</p>
      <Link className="auth-back" href="/">← Back to ONEWORLD</Link>
    </section>
  </main>;
}
