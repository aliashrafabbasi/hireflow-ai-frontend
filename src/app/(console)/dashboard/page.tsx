"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import {
  Button,
  EmptyState,
  ErrorText,
  PageHeader,
  Panel,
  ScorePill,
  ScrollList,
  cardRowClass,
} from "@/components/ui";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { pageSlice, Pagination } from "@/lib/pagination";
import type { ChecksResponse, Job, Resume } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";

const PAGE_SIZE = 10;

export default function DashboardPage() {
  const { user, isAdmin } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [checks, setChecks] = useState<ChecksResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [checksPage, setChecksPage] = useState(1);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [j, r, c] = await Promise.all([
          api.getJobs(),
          api.getResumes(),
          api.getChecks(),
        ]);
        if (!alive) return;
        setJobs(j);
        setResumes(r);
        setChecks(c);
      } catch (err) {
        if (!alive) return;
        setError(err instanceof ApiError ? err.message : "Could not load");
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const firstName = user?.full_name?.split(" ")[0] || "there";
  const recent = checks?.recent || [];
  const pageItems = pageSlice(recent, checksPage, PAGE_SIZE);

  return (
    <div>
      <PageHeader
        title={`Welcome, ${firstName}`}
        subtitle="Add jobs, upload CVs, run matches — then review who checked what."
        action={
          <Link href="/checked">
            <Button type="button">View checked CVs</Button>
          </Link>
        }
      />

      <ErrorText message={error} />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat
          className="animate-fade-up stagger-1"
          label="Open jobs"
          value={jobs.length}
          href="/jobs"
        />
        <Stat
          className="animate-fade-up stagger-2"
          label="Uploaded CVs"
          value={resumes.length}
          href="/resumes"
        />
        <Stat
          className="animate-fade-up stagger-3"
          label="Your checks"
          value={checks?.my_count ?? 0}
          href={checks?.my_id ? `/matches/${checks.my_id}` : "/matches"}
        />
      </div>

      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <Panel className="animate-fade-up stagger-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Team reviews</h2>
            <Link
              href="/matches"
              className="text-sm text-accent transition hover:underline"
            >
              Activity →
            </Link>
          </div>
          {!checks?.people.length ? (
            <EmptyState message="No reviews yet. Start by matching CVs to jobs." />
          ) : (
            <ul className="space-y-2">
              {checks.people.map((p) => (
                <li key={p.user_id || p.name}>
                  {p.user_id ? (
                    <Link
                      href={`/matches/${p.user_id}`}
                      className={cn(
                        cardRowClass,
                        "flex items-center justify-between px-4 py-3",
                      )}
                    >
                      <span className="font-medium text-accent">{p.name}</span>
                      <span className="rounded-full bg-accent px-3 py-1 text-sm font-bold text-on-accent transition group-hover:scale-105">
                        {p.count} CV{p.count === 1 ? "" : "s"}
                      </span>
                    </Link>
                  ) : (
                    <div
                      className={cn(
                        cardRowClass,
                        "flex items-center justify-between px-4 py-3",
                      )}
                    >
                      <span className="font-medium text-muted">{p.name}</span>
                      <span className="rounded-full border border-line px-3 py-1 text-sm">
                        {p.count}
                      </span>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}

          {isAdmin && (
            <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-4">
              <Link
                href="/admin/users"
                className="rounded-xl bg-accent px-3 py-2 text-sm font-semibold text-on-accent transition hover:bg-accent-deep active:scale-[0.98]"
              >
                HR team
              </Link>
              <Link
                href="/admin/settings"
                className="rounded-xl border border-line px-3 py-2 text-sm text-muted transition hover:border-accent/40 hover:text-text"
              >
                Settings
              </Link>
            </div>
          )}
        </Panel>

        <Panel className="animate-fade-up stagger-3 flex max-h-[420px] flex-col">
          <div className="mb-3 flex shrink-0 items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">Recent checks</h2>
            <Link
              href="/checked"
              className="text-sm text-accent transition hover:underline"
            >
              Full list
            </Link>
          </div>
          <p className="mb-3 shrink-0 text-xs text-muted">
            Click a name to open their full review history
          </p>

          {!recent.length ? (
            <EmptyState message="Checked CVs will appear here." />
          ) : (
            <>
              <ScrollList className="min-h-0 flex-1">
                <ul className="space-y-2">
                  {pageItems.map((row, i) => (
                    <li
                      key={`${row.who}-${row.candidate}-${i}`}
                      className={cn(
                        cardRowClass,
                        "flex flex-wrap items-center justify-between gap-2 px-3 py-3",
                      )}
                    >
                      <div className="min-w-0">
                        <p className="text-sm">
                          {row.who_id ? (
                            <Link
                              href={`/matches/${row.who_id}`}
                              className="font-semibold text-accent transition hover:underline"
                            >
                              {row.who}
                            </Link>
                          ) : (
                            <span className="font-semibold text-accent">
                              {row.who}
                            </span>
                          )}
                          {" checked "}
                          <span className="font-medium">{row.candidate}</span>
                        </p>
                        <p className="text-xs text-muted">
                          {formatDate(row.when)}
                        </p>
                      </div>
                      <ScorePill score={row.score} />
                    </li>
                  ))}
                </ul>
              </ScrollList>
              <div className="shrink-0">
                <Pagination
                  page={checksPage}
                  pageSize={PAGE_SIZE}
                  total={recent.length}
                  onChange={setChecksPage}
                />
              </div>
            </>
          )}
        </Panel>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  href,
  className,
}: {
  label: string;
  value: number | string;
  href: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group rounded-3xl border border-line bg-[var(--panel)] p-5 shadow-[var(--shadow)] backdrop-blur-xl transition duration-300",
        "hover:-translate-y-1 hover:border-accent/40 hover:shadow-[var(--glow)]",
        className,
      )}
    >
      <p className="text-sm text-muted transition group-hover:text-text">
        {label}
      </p>
      <p className="mt-2 font-[family-name:var(--font-display)] text-4xl font-semibold text-accent transition group-hover:scale-[1.03]">
        {value}
      </p>
    </Link>
  );
}
