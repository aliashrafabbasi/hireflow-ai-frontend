"use client";

import Link from "next/link";
import { type FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { Button, ErrorText, Field, inputClass } from "@/components/ui";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { ThemeToggle } from "@/lib/theme";

export default function RegisterPage() {
  const { user, loading, login } = useAuth();
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace(user.role === "user" ? "/career" : "/dashboard");
  }, [loading, router, user]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.registerCareerUser({
        full_name: fullName.trim(),
        email: email.trim(),
        password,
      });
      await login(email.trim(), password);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not create your account");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative z-10 grid min-h-screen place-items-center overflow-hidden px-4 py-10">
      <div className="absolute right-4 top-4 md:right-8 md:top-8"><ThemeToggle /></div>
      <div aria-hidden className="pointer-events-none absolute -left-20 top-12 h-80 w-80 rounded-full bg-accent/20 blur-[110px]" />
      <div className="relative w-full max-w-xl rounded-[2rem] border border-line bg-[var(--aside)] p-8 shadow-[var(--shadow)] backdrop-blur-xl md:p-10">
        <span className="inline-flex rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-accent">Career portal</span>
        <h1 className="mt-5 font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight">Start your next chapter.</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">Create an account, upload your CV, and see jobs or career paths that fit your skills.</p>
        <form onSubmit={onSubmit} className="mt-7 space-y-5">
          <Field label="Full name"><input className={inputClass} required autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} /></Field>
          <Field label="Email"><input className={inputClass} required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} /></Field>
          <Field label="Password"><input className={inputClass} required minLength={4} type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} /></Field>
          <ErrorText message={error} />
          <Button type="submit" disabled={busy} className="w-full">{busy ? "Creating your account…" : "Create career account"}</Button>
        </form>
        <p className="mt-5 text-center text-sm text-muted">Already have an account? <Link href="/login" className="font-semibold text-accent hover:underline">Sign in</Link></p>
      </div>
    </div>
  );
}
