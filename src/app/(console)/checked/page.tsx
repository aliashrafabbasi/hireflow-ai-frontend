"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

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
import { pageSlice, Pagination } from "@/lib/pagination";
import type { CheckedResumeItem, CheckedResumesResponse, MatchResult } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";

const PAGE_SIZE = 10;

type Filter =
  | { type: "all" }
  | { type: "user"; userId: string; name: string };

export default function CheckedCvsPage() {
  const [data, setData] = useState<CheckedResumesResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState<Filter>({ type: "all" });
  const [openId, setOpenId] = useState<string | null>(null);
  const [openJobId, setOpenJobId] = useState<string | null>(null);
  const [details, setDetails] = useState<MatchResult[] | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await api.getCheckedResumes(500);
        if (!alive) return;
        setData(res);
      } catch (err) {
        if (!alive) return;
        setError(err instanceof ApiError ? err.message : "Could not load");
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const allResumes = data?.resumes || [];
  const checkers = data?.by_checker || [];

  const filtered = useMemo(() => {
    if (filter.type === "all") return allResumes;
    return allResumes.filter(
      (r) =>
        r.checked_by_id === filter.userId ||
        r.checked_by_users?.some((u) => u.user_id === filter.userId),
    );
  }, [allResumes, filter]);

  useEffect(() => {
    setPage(1);
    setOpenId(null);
    setOpenJobId(null);
    setDetails(null);
    setDetailsError(null);
  }, [filter]);

  const pageItems = pageSlice(filtered, page, PAGE_SIZE);

  const filterLabel =
    filter.type === "all" ? "All records" : `${filter.name}'s records`;

  async function toggleDetails(row: CheckedResumeItem) {
    if (openId === row.resume_id) {
      setOpenId(null);
      setOpenJobId(null);
      setDetails(null);
      setDetailsError(null);
      return;
    }
    setOpenId(row.resume_id);
    setOpenJobId(null);
    setDetails(null);
    setDetailsError(null);
    setDetailsLoading(true);
    try {
      const rows = await api.getMatchesByResume(row.resume_id);
      setDetails(rows);
    } catch (err) {
      setDetails([]);
      setDetailsError(
        err instanceof ApiError ? err.message : "Could not load job scores",
      );
    } finally {
      setDetailsLoading(false);
    }
  }

  return (
    <div>
      <div className="mb-4">
        <Link
          href="/dashboard"
          className="text-sm text-accent transition hover:underline"
        >
          ← Back to Home
        </Link>
      </div>

      <PageHeader
        title="Checked CVs"
        subtitle="Filter by reviewer on the left. Click a CV to expand job-by-job scores."
      />

      <ErrorText message={error} />

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setFilter({ type: "all" })}
          className={cn(
            "animate-fade-up rounded-3xl border p-5 text-left transition duration-300",
            filter.type === "all"
              ? "border-accent bg-accent/10 shadow-[var(--glow)]"
              : "border-line bg-[var(--panel)] hover:-translate-y-1 hover:border-accent/40",
          )}
        >
          <p className="text-sm text-muted">Total checked CVs</p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-4xl font-semibold text-accent">
            {data?.total_checked ?? 0}
          </p>
        </button>
        <button
          type="button"
          onClick={() => setFilter({ type: "all" })}
          className="animate-fade-up stagger-2 rounded-3xl border border-line bg-[var(--panel)] p-5 text-left transition duration-300 hover:-translate-y-1 hover:border-accent/40"
        >
          <p className="text-sm text-muted">Reviewers</p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-4xl font-semibold">
            {checkers.length}
          </p>
        </button>
      </div>

      <div className="mb-6 grid gap-6 lg:grid-cols-5">
        <Panel className="animate-fade-up lg:col-span-2">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">Who checked</h2>
            {filter.type !== "all" && (
              <Button
                type="button"
                variant="ghost"
                className="px-3 py-1.5 text-xs"
                onClick={() => setFilter({ type: "all" })}
              >
                Show all
              </Button>
            )}
          </div>
          <p className="mb-3 text-xs text-muted">Select a reviewer to filter</p>

          {!checkers.length ? (
            <EmptyState message="No checks yet." />
          ) : (
            <ul className="space-y-2">
              <li>
                <button
                  type="button"
                  onClick={() => setFilter({ type: "all" })}
                  className={cn(
                    "flex w-full items-center justify-between px-4 py-3 text-left",
                    cardRowClass,
                    filter.type === "all" &&
                      "border-accent bg-accent/15 shadow-[0_0_20px_rgba(96,205,255,0.1)]",
                  )}
                >
                  <span className="font-medium">Everyone</span>
                  <span className="rounded-full bg-accent px-3 py-1 text-sm font-bold text-on-accent">
                    {allResumes.length}
                  </span>
                </button>
              </li>

              {checkers.map((p) => {
                const active =
                  filter.type === "user" && filter.userId === p.user_id;
                return (
                  <li key={p.user_id}>
                    <button
                      type="button"
                      onClick={() =>
                        setFilter({
                          type: "user",
                          userId: p.user_id,
                          name: p.full_name,
                        })
                      }
                      className={cn(
                        "flex w-full items-center justify-between px-4 py-3 text-left",
                        cardRowClass,
                        active &&
                          "border-accent bg-accent/15 shadow-[0_0_20px_rgba(96,205,255,0.1)]",
                      )}
                    >
                      <span className="font-medium text-accent">
                        {p.full_name}
                      </span>
                      <span className="rounded-full bg-accent px-3 py-1 text-sm font-bold text-on-accent">
                        {p.resumes_checked}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>

        <Panel className="animate-fade-up stagger-2 flex max-h-[calc(100vh-18rem)] flex-col lg:col-span-3">
          <h2 className="mb-1 shrink-0 text-lg font-semibold">
            {filterLabel} ({filtered.length})
          </h2>
          <p className="mb-4 shrink-0 text-xs text-muted">
            Click a CV, then click a job to see matched and missing skills
          </p>

          {!filtered.length ? (
            <EmptyState message="No records for this filter." />
          ) : (
            <>
              <ScrollList className="min-h-0 flex-1">
                <ul className="space-y-2">
                  {pageItems.map((r) => {
                    const open = openId === r.resume_id;
                    return (
                      <li
                        key={r.resume_id}
                        className={cn(
                          "overflow-hidden rounded-2xl border border-line bg-white/[0.03] transition duration-200",
                          open
                            ? "border-accent/40 shadow-[0_0_24px_rgba(96,205,255,0.08)]"
                            : "hover:-translate-y-0.5 hover:border-accent/40 hover:bg-accent/[0.06]",
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => void toggleDetails(r)}
                          className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3 text-left"
                        >
                          <div>
                            <p className="font-semibold">
                              {r.candidate_name ||
                                r.resume_filename ||
                                "Unknown"}
                            </p>
                            <p className="text-sm text-muted">
                              Reviewed by{" "}
                              <span className="font-semibold text-accent">
                                {r.checked_by || "Unknown"}
                              </span>
                              {" · "}
                              {r.jobs_matched} job
                              {r.jobs_matched === 1 ? "" : "s"}
                              <span className="ml-2 text-xs">
                                {open ? "(hide)" : "(show jobs)"}
                              </span>
                            </p>
                            <p className="mt-1 text-xs text-muted">
                              {formatDate(r.checked_at)}
                            </p>
                          </div>
                          <ScorePill score={r.best_score} />
                        </button>

                        {open && (
                          <div className="animate-fade-in space-y-2 border-t border-line px-4 py-3">
                            {detailsLoading ? (
                              <p className="text-sm text-muted">Loading jobs…</p>
                            ) : detailsError ? (
                              <p className="text-sm text-low">{detailsError}</p>
                            ) : !details?.length ? (
                              <p className="text-sm text-muted">
                                No job match rows found.
                              </p>
                            ) : (
                              details
                                .slice()
                                .sort((a, b) => b.match_score - a.match_score)
                                .map((m) => {
                                  const jobOpen = openJobId === m.id;
                                  const matched = m.matched_skills || [];
                                  const missing = m.missing_skills || [];
                                  return (
                                    <div
                                      key={m.id}
                                      className={cn(
                                        "overflow-hidden rounded-xl border border-line bg-white/[0.02] transition duration-200",
                                        jobOpen
                                          ? "border-accent/35 bg-accent/[0.06]"
                                          : "hover:border-accent/30 hover:bg-accent/[0.04]",
                                      )}
                                    >
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setOpenJobId(jobOpen ? null : m.id);
                                        }}
                                        className="flex w-full flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-left"
                                      >
                                        <div className="min-w-0 flex-1">
                                          <p className="text-sm font-medium">
                                            {m.job_title || "Job"}
                                          </p>
                                          <p className="text-xs text-muted">
                                            {m.company || "—"}
                                            <span className="ml-2 text-[11px] text-accent">
                                              {jobOpen
                                                ? "· hide skills"
                                                : "· show skills"}
                                            </span>
                                          </p>
                                        </div>
                                        <ScorePill score={m.match_score} />
                                      </button>

                                      {jobOpen && (
                                        <div className="animate-fade-in space-y-3 border-t border-line px-3 py-3">
                                          {m.explanation && (
                                            <p className="text-xs leading-relaxed text-muted">
                                              {m.explanation}
                                            </p>
                                          )}

                                          <div>
                                            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-good">
                                              Matched skills ({matched.length})
                                            </p>
                                            {matched.length ? (
                                              <div className="flex flex-wrap gap-1.5">
                                                {matched.map((s) => (
                                                  <span
                                                    key={`m-${m.id}-${s}`}
                                                    className="rounded-full bg-emerald-400/15 px-2.5 py-1 text-[11px] font-medium text-good ring-1 ring-emerald-400/25"
                                                  >
                                                    {s}
                                                  </span>
                                                ))}
                                              </div>
                                            ) : (
                                              <p className="text-xs text-muted">
                                                None recorded
                                              </p>
                                            )}
                                          </div>

                                          <div>
                                            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-low">
                                              Missing skills ({missing.length})
                                            </p>
                                            {missing.length ? (
                                              <div className="flex flex-wrap gap-1.5">
                                                {missing.map((s) => (
                                                  <span
                                                    key={`x-${m.id}-${s}`}
                                                    className="rounded-full bg-rose-400/15 px-2.5 py-1 text-[11px] font-medium text-low ring-1 ring-rose-400/25"
                                                  >
                                                    {s}
                                                  </span>
                                                ))}
                                              </div>
                                            ) : (
                                              <p className="text-xs text-muted">
                                                None — full skill coverage
                                              </p>
                                            )}
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  );
                                })
                            )}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </ScrollList>
              <div className="shrink-0">
                <Pagination
                  page={page}
                  pageSize={PAGE_SIZE}
                  total={filtered.length}
                  onChange={(p) => {
                    setPage(p);
                    setOpenId(null);
                    setOpenJobId(null);
                    setDetails(null);
                    setDetailsError(null);
                  }}
                />
              </div>
            </>
          )}
        </Panel>
      </div>
    </div>
  );
}
