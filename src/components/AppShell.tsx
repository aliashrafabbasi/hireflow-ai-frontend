"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { useAuth } from "@/lib/auth";
import { ThemeToggle } from "@/lib/theme";
import { cn } from "@/lib/utils";

const staffNav = [
  { href: "/dashboard", label: "Home" },
  { href: "/jobs", label: "Jobs" },
  { href: "/resumes", label: "CVs" },
  { href: "/checked", label: "Checked CVs" },
  { href: "/matches", label: "Activity" },
];

const adminNav = [
  { href: "/admin/users", label: "HR team" },
  { href: "/admin/career-users", label: "Career users" },
  { href: "/admin/settings", label: "Settings" },
];

const careerNav = [
  { href: "/career", label: "Career center" },
  { href: "/career/coach", label: "Career coach" },
];

export function AppShell({ children }: { children: ReactNode }) {
  const { user, loading, logout, isAdmin, isCareerUser } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
    if (!loading && user && isCareerUser && !pathname.startsWith("/career")) {
      router.replace("/career");
    }
    if (!loading && user && !isCareerUser && pathname.startsWith("/career")) {
      router.replace("/dashboard");
    }
  }, [loading, user, router, isCareerUser, pathname]);

  if (loading || !user) {
    return (
      <div className="relative z-10 grid min-h-screen place-items-center text-muted">
        <div className="animate-fade-up text-center">
          <span className="mb-3 inline-grid h-10 w-10 place-items-center rounded-xl bg-accent text-sm font-bold text-on-accent shadow-[var(--glow)]">
            HF
          </span>
          <p className="text-sm">Loading console…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative z-10 mx-auto flex h-screen max-w-[1440px] gap-0 overflow-hidden md:gap-6 md:p-6">
      <aside className="animate-fade-in hidden h-full w-[270px] shrink-0 flex-col justify-between overflow-hidden rounded-[1.75rem] border border-line bg-[var(--aside)] p-6 shadow-[var(--shadow)] backdrop-blur-xl md:flex">
        <div>
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-sm font-bold text-on-accent shadow-[var(--glow)] transition duration-300 hover:scale-105">
              HF
            </span>
            <div>
              <p className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight">
                HireFlow
              </p>
              <p className="text-xs text-muted">AI Hiring OS</p>
            </div>
          </div>

          <nav className="mt-10 space-y-1">
            {(isCareerUser ? careerNav : staffNav).map((item) => (
              <NavLink
                key={item.href}
                href={item.href}
                label={item.label}
                active={isNavActive(pathname, item.href)}
              />
            ))}
          </nav>

          {isAdmin && !isCareerUser && (
            <div className="mt-8">
              <p className="mb-2 px-3 text-[10px] uppercase tracking-[0.22em] text-accent/70">
                Admin
              </p>
              <nav className="space-y-1">
                {adminNav.map((item) => (
                  <NavLink
                    key={item.href}
                    href={item.href}
                    label={item.label}
                    active={pathname === item.href}
                  />
                ))}
              </nav>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <ThemeToggle className="w-full justify-center rounded-xl border border-line bg-black/[0.02] px-3 py-2 text-sm text-muted transition duration-200 hover:border-accent/40 hover:text-text dark:bg-white/[0.03]" />
          <div className="rounded-2xl border border-line bg-black/[0.02] p-4 transition duration-300 hover:border-accent/30 hover:bg-[var(--card-hover)] dark:bg-white/[0.03]">
            <p className="text-sm font-medium">{user.full_name}</p>
            <p className="text-xs text-muted">{user.email}</p>
            <p className="mt-2 inline-flex rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 text-[11px] uppercase tracking-wide text-accent">
              {user.role}
            </p>
            <button
              type="button"
              onClick={logout}
              className="mt-4 w-full rounded-xl border border-line px-3 py-2 text-sm text-muted transition duration-200 hover:border-accent/40 hover:bg-black/[0.03] hover:text-text active:scale-[0.98] dark:hover:bg-white/5"
            >
              Sign out
            </button>
          </div>
        </div>
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-line px-4 py-4 md:hidden">
          <div>
            <p className="font-[family-name:var(--font-display)] text-xl font-semibold">
              HireFlow
            </p>
            <p className="text-xs text-muted">
              {user.full_name} · {user.role}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle className="rounded-xl border border-line bg-panel px-3 py-2 text-sm" />
            <button
              type="button"
              onClick={logout}
              className="rounded-xl border border-line bg-panel px-3 py-2 text-sm transition hover:border-accent/40"
            >
              Sign out
            </button>
          </div>
        </header>

        <nav className="flex shrink-0 gap-1 overflow-x-auto border-b border-line px-2 py-2 md:hidden">
          {[...(isCareerUser ? careerNav : staffNav), ...(isAdmin ? adminNav : [])].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "whitespace-nowrap rounded-full px-3 py-1.5 text-sm transition duration-200",
                pathname === item.href ||
                  (item.href === "/matches" && pathname.startsWith("/matches"))
                  ? "bg-accent text-on-accent shadow-[var(--glow)]"
                  : "text-muted hover:bg-black/5 hover:text-text dark:hover:bg-white/5",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <main className="animate-fade-up min-h-0 flex-1 overflow-y-auto p-4 md:p-2 md:pl-0">
          {children}
        </main>
      </div>
    </div>
  );
}

function isNavActive(pathname: string, href: string) {
  if (href === "/matches") return pathname.startsWith("/matches");
  return pathname === href;
}

function NavLink({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "relative block rounded-xl px-3 py-2.5 text-sm transition duration-200",
        active
          ? "bg-accent font-semibold text-on-accent shadow-[var(--glow)]"
          : "text-muted hover:translate-x-0.5 hover:bg-black/5 hover:text-text dark:hover:bg-white/5",
      )}
    >
      {label}
    </Link>
  );
}
