"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import {
  EmptyState,
  ErrorText,
  PageHeader,
  Panel,
  ScorePill,
} from "@/components/ui";
import { ApiError, api } from "@/lib/api";
import { pageSlice, Pagination } from "@/lib/pagination";
import type { PersonChecksResponse } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";

const PAGE_SIZE = 10;

export default function PersonChecksPage() {
  const params = useParams<{ userId: string }>();
  const userId = params.userId;
  const [data, setData] = useState<PersonChecksResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!userId) return;
    let alive = true;
    (async () => {
      setLoading(true);
      try {
        const res = await api.getPersonChecks(userId);
        if (!alive) return;
        setData(res);
        setError(null);
      } catch (err) {
        if (!alive) return;
        setError(err instanceof ApiError ? err.message : "Could not load");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [userId]);

  useEffect(() => {
    setPage(1);
    setOpenId(null);
  }, [userId]);

  const resumes = data?.resumes || [];
  const pageItems = pageSlice(resumes, page, PAGE_SIZE);

  return (
    <div>
      <div className="mb-4">
        <Link href="/matches" className="text-sm text-accent hover:underline">
          ← Back to Activity
        </Link>
      </div>

      <PageHeader
        title={data?.name || (loading ? "Loading…" : "Reviewer")}
        subtitle={
          data
            ? `${data.count} CV${data.count === 1 ? "" : "s"} reviewed${
                data.email ? ` · ${data.email}` : ""
              }`
            : "Click a best-match row to expand skills and score details."
        }
      />

      <ErrorText message={error} />

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <Panel>
          <p className="text-sm text-muted">Total checked</p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-5xl font-semibold text-accent">
            {data?.count ?? (loading ? "…" : 0)}
          </p>
        </Panel>
        <Panel>
          <p className="text-sm text-muted">Average score</p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-5xl font-semibold">
            {data?.resumes.length
              ? `${Math.round(
                  data.resumes.reduce((s, r) => s + r.score, 0) /
                    data.resumes.length,
                )}%`
              : "—"}
          </p>
        </Panel>
      </div>

      <Panel className="animate-fade-up">
        <h2 className="mb-1 text-xl font-semibold">Reviewed CVs</h2>
        <p className="mb-4 text-sm text-muted">
          Click a row to expand matched skills, gaps, and summary
        </p>

        {loading ? (
          <p className="text-sm text-muted">Loading…</p>
        ) : !data?.resumes.length ? (
          <EmptyState message="This reviewer has not checked any CVs yet." />
        ) : (
          <>
            <ul className="space-y-3">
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
                      onClick={() =>
                        setOpenId(open ? null : r.resume_id)
                      }
                      className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-4 text-left transition"
                    >
                      <div>
                        <p className="text-lg font-semibold">{r.candidate}</p>
                        <p className="text-sm">
                          {r.best_job ? (
                            <>
                              <span className="text-muted">Best job: </span>
                              <span className="font-semibold text-accent">
                                {r.best_job}
                                {r.company ? ` · ${r.company}` : ""}
                              </span>
                              <span className="ml-2 text-xs text-muted">
                                {open ? "(hide)" : "(show details)"}
                              </span>
                            </>
                          ) : (
                            <span className="text-muted">No job score yet</span>
                          )}
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          {formatDate(r.when)}
                        </p>
                      </div>
                      <ScorePill score={r.score} />
                    </button>

                    {open && (
                      <div className="animate-fade-in space-y-4 border-t border-line px-4 py-4">
                        <div className="rounded-2xl border border-accent/25 bg-gradient-to-br from-accent/10 via-transparent to-accent-2/10 p-4">
                          <p className="text-xs uppercase tracking-wide text-accent">
                            Best match details
                          </p>
                          <p className="mt-1 text-xl font-semibold">
                            {r.best_job || "—"}
                          </p>
                          {r.company && (
                            <p className="text-sm text-muted">{r.company}</p>
                          )}
                          <div className="mt-3">
                            <ScorePill score={r.score} />
                          </div>
                        </div>

                        {r.explanation && (
                          <div>
                            <p className="mb-1 text-sm font-medium">Summary</p>
                            <p className="text-sm leading-relaxed text-muted">
                              {r.explanation}
                            </p>
                          </div>
                        )}

                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <p className="mb-2 text-sm font-medium text-good">
                              Matched skills
                            </p>
                            {r.matched_skills?.length ? (
                              <div className="flex flex-wrap gap-2">
                                {r.matched_skills.map((s) => (
                                  <span
                                    key={s}
                                    className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1 text-xs text-good transition hover:scale-105"
                                  >
                                    {s}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <p className="text-xs text-muted">None listed</p>
                            )}
                          </div>
                          <div>
                            <p className="mb-2 text-sm font-medium text-low">
                              Missing skills
                            </p>
                            {r.missing_skills?.length ? (
                              <div className="flex flex-wrap gap-2">
                                {r.missing_skills.map((s) => (
                                  <span
                                    key={s}
                                    className="rounded-full border border-rose-400/30 bg-rose-400/10 px-2.5 py-1 text-xs text-low transition hover:scale-105"
                                  >
                                    {s}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <p className="text-xs text-muted">None listed</p>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
            <Pagination
              page={page}
              pageSize={PAGE_SIZE}
              total={resumes.length}
              onChange={(p) => {
                setPage(p);
                setOpenId(null);
              }}
            />
          </>
        )}
      </Panel>
    </div>
  );
}
