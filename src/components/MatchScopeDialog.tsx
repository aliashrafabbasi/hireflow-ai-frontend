"use client";

import { useEffect } from "react";

import { Button, cardRowClass } from "@/components/ui";
import type { Job } from "@/lib/types";
import { cn } from "@/lib/utils";

type MatchScope = "single" | "posted" | "all";

export function MatchScopeDialog({
  open,
  resumeName,
  postedJobs,
  allJobs,
  mode,
  selectedPostedJobId,
  selectedAllJobId,
  busy = false,
  onModeChange,
  onSelectedPostedJobIdChange,
  onSelectedAllJobIdChange,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  resumeName: string;
  postedJobs: Job[];
  allJobs: Job[];
  mode: MatchScope | null;
  selectedPostedJobId: string;
  selectedAllJobId: string;
  busy?: boolean;
  onModeChange: (mode: MatchScope) => void;
  onSelectedPostedJobIdChange: (jobId: string) => void;
  onSelectedAllJobIdChange: (jobId: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && !busy) onCancel();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, busy, onCancel]);

  if (!open) return null;

  const canConfirm =
    !busy &&
    !!mode &&
    (mode !== "single" || !!selectedPostedJobId || !!selectedAllJobId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close"
        className="absolute inset-0 animate-fade-in backdrop-blur-sm"
        style={{ background: "var(--overlay)" }}
        disabled={busy}
        onClick={() => {
          if (!busy) onCancel();
        }}
      />

      <div
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-xl animate-soft-scale overflow-hidden rounded-[1.75rem] border border-line bg-[var(--panel-solid)] p-6 shadow-[var(--shadow)]"
      >
        <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight">
          Match jobs
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Choose how to match {resumeName}.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <button
            type="button"
            disabled={busy || postedJobs.length === 0 && allJobs.length === 0}
            onClick={() => onModeChange("single")}
            className={cn(
              cardRowClass,
              "rounded-2xl p-4 text-left",
              mode === "single" &&
                "border-accent/60 bg-[var(--card-hover)] shadow-[var(--glow)]",
              postedJobs.length === 0 && allJobs.length === 0 && "cursor-not-allowed opacity-60",
            )}
          >
            <p className="text-sm font-semibold">Match job by choosing</p>
            <p className="mt-1 text-xs text-muted">
              Choose one specific job and match this CV only against that role.
            </p>
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => onModeChange("posted")}
            className={cn(
              cardRowClass,
              "rounded-2xl p-4 text-left",
              mode === "posted" &&
                "border-accent/60 bg-[var(--card-hover)] shadow-[var(--glow)]",
            )}
          >
            <p className="text-sm font-semibold">Match your all posted jobs</p>
            <p className="mt-1 text-xs text-muted">
              Match this CV against all jobs posted by the current HR user.
            </p>
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => onModeChange("all")}
            className={cn(
              cardRowClass,
              "rounded-2xl p-4 text-left",
              mode === "all" &&
                "border-accent/60 bg-[var(--card-hover)] shadow-[var(--glow)]",
            )}
          >
            <p className="text-sm font-semibold">Match all jobs</p>
            <p className="mt-1 text-xs text-muted">
              Compare this CV against every job available in the database.
            </p>
          </button>
        </div>

        {mode === "single" && (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-[0.16em] text-muted">
                Your posted jobs
              </label>
              <select
                className="w-full rounded-xl border border-line bg-[var(--input)] px-3.5 py-2.5 text-sm text-text outline-none transition duration-200 hover:border-accent/30 focus:border-accent/55 focus:ring-2 focus:ring-accent/20"
                value={selectedPostedJobId}
                disabled={busy || postedJobs.length === 0}
                onChange={(e) => onSelectedPostedJobIdChange(e.target.value)}
              >
                {postedJobs.length === 0 ? (
                  <option value="">No posted jobs</option>
                ) : (
                  <>
                    <option value="">Choose your posted job</option>
                    {postedJobs.map((job) => (
                      <option key={job.id} value={job.id}>
                        {job.title} · {job.company}
                      </option>
                    ))}
                  </>
                )}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-[0.16em] text-muted">
                All jobs
              </label>
              <select
                className="w-full rounded-xl border border-line bg-[var(--input)] px-3.5 py-2.5 text-sm text-text outline-none transition duration-200 hover:border-accent/30 focus:border-accent/55 focus:ring-2 focus:ring-accent/20"
                value={selectedAllJobId}
                disabled={busy || allJobs.length === 0}
                onChange={(e) => onSelectedAllJobIdChange(e.target.value)}
              >
                {allJobs.length === 0 ? (
                  <option value="">No jobs available</option>
                ) : (
                  <>
                    <option value="">Choose from all jobs</option>
                    {allJobs.map((job) => (
                      <option key={job.id} value={job.id}>
                        {job.title} · {job.company}
                      </option>
                    ))}
                  </>
                )}
              </select>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            disabled={busy}
            onClick={onCancel}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            disabled={!canConfirm}
            onClick={onConfirm}
          >
            {busy ? "Matching..." : "Match now"}
          </Button>
        </div>
      </div>
    </div>
  );
}