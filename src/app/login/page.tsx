"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { Button, ErrorText, Field, inputClass } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { ThemeToggle } from "@/lib/theme";

export default function LoginPage() {
  const { login, user, loading } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace(user.role === "user" ? "/career" : "/dashboard");
  }, [loading, user, router]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(email.trim(), password);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Login failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative z-10 grid min-h-screen place-items-center overflow-hidden px-4 py-10">
      <div className="absolute right-4 top-4 z-20 md:right-8 md:top-8">
        <ThemeToggle />
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 top-16 h-72 w-72 rounded-full bg-accent/20 blur-[100px]"
        style={{ animation: "float-glow 7s ease-in-out infinite" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 bottom-10 h-80 w-80 rounded-full bg-accent-2/15 blur-[110px]"
        style={{ animation: "float-glow 9s ease-in-out infinite reverse" }}
      />

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-line bg-[var(--aside)] shadow-[var(--shadow)] backdrop-blur-xl md:grid-cols-2">
        <div className="relative hidden overflow-hidden border-r border-line p-10 md:flex md:flex-col md:justify-between">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                "radial-gradient(circle at 30% 20%, rgba(0,120,212,0.28), transparent 40%), radial-gradient(circle at 80% 70%, rgba(96,205,255,0.18), transparent 35%)",
            }}
          />
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-accent">
              Secure hiring OS
            </span>
            <p className="mt-6 font-[family-name:var(--font-display)] text-5xl font-semibold leading-[1.05] tracking-tight">
              HireFlow
            </p>
            <p className="mt-4 max-w-sm text-base leading-relaxed text-muted">
              Domain-aware matching, checker accountability, and admin
              controls — built like a modern security SaaS console.
            </p>
          </div>
          <ul className="relative space-y-3 text-sm text-muted">
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              Resume ingest & skill extraction
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-accent-2" />
              Best-fit scoring across all jobs
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              Checked-by audit trail
            </li>
          </ul>
        </div>

        <form onSubmit={onSubmit} className="relative space-y-5 p-8 md:p-10">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight">
              Sign in
            </h1>
            <p className="mt-1 text-sm text-muted">
              Sign in to manage hiring or explore your career path.
            </p>
          </div>

          <Field label="Email">
            <input
              className={inputClass}
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>

          <Field label="Password">
            <input
              className={inputClass}
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>

          <ErrorText message={error} />

          <Button
            type="submit"
            disabled={busy}
            className="w-full"
            style={{ animation: busy ? undefined : "pulse-ring 2.4s infinite" }}
          >
            {busy ? "Authenticating…" : "Sign in"}
          </Button>

          <p className="text-center text-sm text-muted">
            New here?{" "}
            <Link href="/register" className="font-semibold text-accent hover:underline">
              Create a career account
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
