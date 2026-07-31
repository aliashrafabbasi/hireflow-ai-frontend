"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import {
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
import type { ChecksResponse } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";

const PAGE_SIZE = 10;

export default function MatchesPage() {
  const [data, setData] = useState<ChecksResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await api.getChecks();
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

  const recent = data?.recent || [];
  const pageItems = pageSlice(recent, page, PAGE_SIZE);

  return (
    <div>
      <PageHeader
        title="Review activity"
        subtitle="See who reviewed each CV. Click a name to open their full history and scores."
      />

      <ErrorText message={error} />

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <Panel className="animate-fade-up transition duration-300 hover:border-accent/30">
          <p className="text-sm text-muted">Your reviews</p>
          {data?.my_id ? (
            <Link
              href={`/matches/${data.my_id}`}
              className="group mt-2 block transition"
            >
              <p className="font-[family-name:var(--font-display)] text-5xl font-semibold text-accent transition group-hover:scale-[1.03]">
                {data.my_count}
              </p>
              <p className="mt-2 text-lg font-semibold text-accent underline-offset-4 transition group-hover:underline">
                {data.my_name} →
              </p>
            </Link>
          ) : (
            <p className="mt-2 font-[family-name:var(--font-display)] text-5xl font-semibold text-accent">
              —
            </p>
          )}
        </Panel>

        <Panel className="animate-fade-up stagger-2">
          <p className="mb-3 text-sm text-muted">Team reviewers</p>
          {!data?.people.length ? (
            <EmptyState message="No reviews yet. Match CVs to jobs to start tracking activity." />
          ) : (
            <ul className="space-y-2">
              {data.people.map((p) => (
                <li key={p.user_id}>
                  <Link
                    href={`/matches/${p.user_id}`}
                    className={cn(
                      cardRowClass,
                      "flex items-center justify-between px-4 py-3",
                    )}
                  >
                    <span className="text-lg font-medium text-accent">
                      {p.name}
                    </span>
                    <span className="rounded-full bg-accent px-3 py-1 text-sm font-bold text-on-accent">
                      {p.count} CV{p.count === 1 ? "" : "s"}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel className="animate-fade-up stagger-3 flex max-h-[calc(100vh-16rem)] flex-col">
        <h2 className="mb-1 shrink-0 text-xl font-semibold">Recent activity</h2>
        <p className="mb-4 shrink-0 text-sm text-muted">
          Click a reviewer name to see their complete list
        </p>

        {!data?.recent.length ? (
          <EmptyState message="No activity yet. Match CVs from the CVs page." />
        ) : (
          <>
            <ScrollList className="min-h-0 flex-1">
              <ul className="space-y-3">
                {pageItems.map((row, i) => (
                  <li
                    key={`${row.who}-${row.candidate}-${i}`}
                    className={cn(
                      cardRowClass,
                      "flex flex-wrap items-center justify-between gap-3 px-4 py-3",
                    )}
                  >
                    <div>
                      <p className="text-base">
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
                        {" reviewed "}
                        <span className="font-semibold">{row.candidate}</span>
                      </p>
                      <p className="text-xs text-muted">{formatDate(row.when)}</p>
                    </div>
                    <ScorePill score={row.score} />
                  </li>
                ))}
              </ul>
            </ScrollList>
            <div className="shrink-0">
              <Pagination
                page={page}
                pageSize={PAGE_SIZE}
                total={recent.length}
                onChange={setPage}
              />
            </div>
          </>
        )}
      </Panel>
    </div>
  );
}
