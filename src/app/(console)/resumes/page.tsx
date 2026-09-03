"use client";

import { useEffect, useRef, useState } from "react";

import { ConfirmDialog } from "@/components/ConfirmDialog";
import { MatchScopeDialog } from "@/components/MatchScopeDialog";
import { ProcessOverlay } from "@/components/ProcessOverlay";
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
import type { BestMatchResponse, Job, MatchResult, Resume } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";

const PAGE_SIZE = 10;

const UPLOAD_STEPS = [
  "Uploading file",
  "Parsing resume text",
  "Analyzing skills with AI",
  "Saving to HireFlow",
];

const MATCH_STEPS = [
  "Loading resume & jobs",
  "Scoring against open roles",
  "Building best-fit summary",
];

export default function ResumesPage() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [scope, setScope] = useState<"all" | "my">("all");
  const [postedJobs, setPostedJobs] = useState<Job[]>([]);
  const [allJobs, setAllJobs] = useState<Job[]>([]);
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadStep, setUploadStep] = useState(0);
  const [uploadFileName, setUploadFileName] = useState<string | null>(null);
  const [matchingId, setMatchingId] = useState<string | null>(null);
  const [matchStep, setMatchStep] = useState(0);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [lastMatch, setLastMatch] = useState<BestMatchResponse | null>(null);
  const [matchHistory, setMatchHistory] = useState<Record<string, MatchResult[]>>(
    {},
  );
  const [pendingDelete, setPendingDelete] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [matchDialogResume, setMatchDialogResume] = useState<Resume | null>(
    null,
  );
  const [matchMode, setMatchMode] = useState<
    "single" | "posted" | "all" | null
  >(null);
  const [selectedPostedJobId, setSelectedPostedJobId] = useState("");
  const [selectedAllJobId, setSelectedAllJobId] = useState("");
  const uploadTimers = useRef<number[]>([]);
  const matchTimers = useRef<number[]>([]);

  function clearTimers(ref: { current: number[] }) {
    ref.current.forEach((id) => window.clearTimeout(id));
    ref.current = [];
  }

  function runStagedSteps(
    ref: { current: number[] },
    setStep: (n: number) => void,
    count: number,
    gapMs: number,
  ) {
    clearTimers(ref);
    setStep(0);
    for (let i = 1; i < count; i++) {
      const id = window.setTimeout(() => setStep(i), i * gapMs);
      ref.current.push(id);
    }
  }

  async function load(nextScope: "all" | "my" = scope) {
    try {
      const [resumeRows, myJobRows, allJobRows] = await Promise.all([
        api.getResumes(nextScope),
        api.getMyJobs(),
        api.getJobs(),
      ]);
      setResumes(resumeRows);
      setPostedJobs(myJobRows);
      setAllJobs(allJobRows);
      setError(null);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to load resumes/jobs",
      );
    }
  }

  useEffect(() => {
    void load(scope);
    return () => {
      clearTimers(uploadTimers);
      clearTimers(matchTimers);
    };
  }, [scope]);

  useEffect(() => {
    const maxPage = Math.max(1, Math.ceil(resumes.length / PAGE_SIZE));
    if (page > maxPage) setPage(maxPage);
  }, [resumes.length, page]);

  useEffect(() => {
    if (matchMode !== "single") return;
    if (!selectedPostedJobId && postedJobs.length > 0) {
      setSelectedPostedJobId(postedJobs[0].id);
    }
    if (!selectedAllJobId && allJobs.length > 0) {
      setSelectedAllJobId(allJobs[0].id);
    }
  }, [matchMode, selectedPostedJobId, selectedAllJobId, postedJobs, allJobs]);

  const pageItems = pageSlice(resumes, page, PAGE_SIZE);
  const matchingName =
    resumes.find((r) => r.id === matchingId)?.candidate_name ||
    resumes.find((r) => r.id === matchingId)?.original_filename ||
    "CV";
  const previousMatches =
    lastMatch && matchHistory[lastMatch.resume_id]
      ? matchHistory[lastMatch.resume_id].slice(1)
      : [];

  async function onUpload(file: File | null) {
    if (!file) return;
    setUploading(true);
    setUploadFileName(file.name);
    setError(null);
    runStagedSteps(uploadTimers, setUploadStep, UPLOAD_STEPS.length, 1800);
    try {
      await api.uploadResume(file);
      clearTimers(uploadTimers);
      setUploadStep(UPLOAD_STEPS.length - 1);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Upload failed");
    } finally {
      clearTimers(uploadTimers);
      setUploading(false);
      setUploadFileName(null);
      setUploadStep(0);
    }
  }

  function openMatchDialog(resume: Resume) {
    setMatchDialogResume(resume);
    setMatchMode(null);
    setSelectedPostedJobId("");
    setSelectedAllJobId("");
  }

  function closeMatchDialog() {
    if (matchingId) return;
    setMatchDialogResume(null);
    setMatchMode(null);
    setSelectedPostedJobId("");
    setSelectedAllJobId("");
  }

  async function onMatch(
    id: string,
    mode: "single" | "posted" | "all",
    jobId?: string,
  ) {
    const resume = resumes.find((r) => r.id === id);
    const selectedJob = postedJobs.find((j) => j.id === jobId);

    setMatchingId(id);
    setError(null);
    runStagedSteps(matchTimers, setMatchStep, MATCH_STEPS.length, 2200);
    try {
      let result: BestMatchResponse;
      if (mode === "single" && jobId) {
        const single = await api.matchResumeWithJob(id, jobId, true);
        result = {
          resume_id: id,
          candidate_name:
            resume?.candidate_name || resume?.original_filename || null,
          resume_filename: resume?.original_filename || null,
          score_threshold: 0,
          best_job: {
            job_id: selectedJob?.id || single.job_id,
            job_title: selectedJob?.title || "Selected job",
            company: selectedJob?.company || "-",
            match_score: single.match_score,
            matched_skills: single.matched_skills || [],
            missing_skills: single.missing_skills || [],
            summary: single.explanation || null,
          },
          qualified_jobs: [
            {
              job_id: selectedJob?.id || single.job_id,
              job_title: selectedJob?.title || "Selected job",
              company: selectedJob?.company || "-",
              match_score: single.match_score,
              matched_skills: single.matched_skills || [],
              missing_skills: single.missing_skills || [],
              summary: single.explanation || null,
            },
          ],
          checked_by: single.checked_by || null,
          checked_by_id: single.checked_by_id || null,
        };
      } else if (mode === "posted") {
        result = await api.matchResumeMyPostedJobs(id, true);
      } else {
        result = await api.matchResume(id, true);
      }
      clearTimers(matchTimers);
      setMatchStep(MATCH_STEPS.length - 1);
      const persistedHistory = await api.getMatchesByResume(result.resume_id);
      setMatchHistory((prev) => ({
        ...prev,
        [result.resume_id]: persistedHistory,
      }));
      setLastMatch(result);
      setMatchDialogResume(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Match failed");
    } finally {
      clearTimers(matchTimers);
      setMatchingId(null);
      setMatchStep(0);
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    const { id } = pendingDelete;
    setDeletingId(id);
    setError(null);
    try {
      await api.deleteResume(id);
      if (lastMatch?.resume_id === id) setLastMatch(null);
      setPendingDelete(null);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Delete failed");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div>
      <PageHeader
        title="CVs"
        subtitle="Upload a CV, run Match jobs, and review the best fit on the right."
        action={
          <label
            className={cn(
              "inline-flex cursor-pointer",
              uploading && "pointer-events-none opacity-60",
            )}
          >
            <span className="rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-on-accent shadow-[var(--glow)] transition duration-200 hover:bg-accent-deep hover:shadow-[0_0_28px_rgba(96,205,255,0.35)] active:scale-[0.98]">
              {uploading ? "Working…" : "Upload CV"}
            </span>
            <input
              type="file"
              accept=".pdf,.doc,.docx,application/pdf"
              className="hidden"
              disabled={uploading || !!matchingId}
              onChange={(e) => {
                const f = e.target.files?.[0] || null;
                e.target.value = "";
                void onUpload(f);
              }}
            />
          </label>
        }
      />

      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          type="button"
          variant={scope === "all" ? "primary" : "ghost"}
          onClick={() => {
            setPage(1);
            setScope("all");
          }}
        >
          All CVs
        </Button>
        <Button
          type="button"
          variant={scope === "my" ? "primary" : "ghost"}
          onClick={() => {
            setPage(1);
            setScope("my");
          }}
        >
          Your CVs
        </Button>
      </div>

      <ErrorText message={error} />

      <div className="mt-4 grid gap-6 xl:grid-cols-5">
        <Panel className="animate-fade-up flex max-h-[calc(100vh-11rem)] flex-col xl:col-span-3">
          <h2 className="mb-4 shrink-0 text-lg font-semibold">
            {scope === "my" ? "Your CVs" : "All CVs"} ({resumes.length})
          </h2>
          {resumes.length === 0 ? (
            <EmptyState message="No CVs yet. Upload a resume to begin matching." />
          ) : (
            <ScrollList className="min-h-0 flex-1">
              <ul className="space-y-3">
                {pageItems.map((r) => (
                  <li
                    key={r.id}
                    data-testid="resume-row"
                    data-resume-id={r.id}
                    data-resume-filename={r.original_filename}
                    className={cn(
                      cardRowClass,
                      "flex flex-wrap items-center justify-between gap-3 p-4",
                    )}
                  >
                    <div>
                      <p className="font-semibold" data-testid="resume-name">
                        {r.candidate_name || r.original_filename}
                      </p>
                      <p className="text-xs text-muted">
                        {formatDate(r.uploaded_at)}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        data-testid="match-jobs-btn"
                        disabled={
                          matchingId === r.id ||
                          deletingId === r.id ||
                          uploading
                        }
                        onClick={() => openMatchDialog(r)}
                      >
                        {matchingId === r.id ? "Matching…" : "Match jobs"}
                      </Button>
                      <Button
                        type="button"
                        variant="danger"
                        disabled={
                          deletingId === r.id ||
                          matchingId === r.id ||
                          uploading
                        }
                        onClick={() =>
                          setPendingDelete({
                            id: r.id,
                            name: r.candidate_name || r.original_filename,
                          })
                        }
                      >
                        {deletingId === r.id ? "Deleting…" : "Delete"}
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </ScrollList>
          )}
          <div className="shrink-0">
            <Pagination
              page={page}
              pageSize={PAGE_SIZE}
              total={resumes.length}
              onChange={setPage}
            />
          </div>
        </Panel>

        <Panel
          className="animate-fade-up stagger-2 xl:col-span-2"
          data-testid="match-result-panel"
        >
          <h2 className="mb-4 text-lg font-semibold">Match result</h2>
          {!lastMatch ? (
            <EmptyState message="Run Match jobs on a CV to see the best role here." />
          ) : (
            <div className="animate-soft-scale space-y-4">
              <div>
                <p className="text-sm text-muted">Candidate</p>
                <p
                  className="text-lg font-semibold"
                  data-testid="match-candidate"
                >
                  {lastMatch.candidate_name || lastMatch.resume_filename}
                </p>
                {lastMatch.checked_by && (
                  <p className="text-xs text-muted">
                    Reviewed by {lastMatch.checked_by}
                  </p>
                )}
              </div>

              <div
                data-testid="best-match-card"
                className="rounded-2xl border border-accent/25 bg-gradient-to-br from-accent/15 via-transparent to-accent-2/10 p-4 transition duration-300 hover:border-accent/45 hover:shadow-[0_0_28px_rgba(96,205,255,0.12)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-accent">
                      Best match
                    </p>
                    <p
                      className="text-lg font-semibold"
                      data-testid="best-match-title"
                    >
                      {lastMatch.best_job.job_title}
                    </p>
                    <p
                      className="text-sm text-muted"
                      data-testid="best-match-company"
                    >
                      {lastMatch.best_job.company}
                    </p>
                  </div>
                  <ScorePill score={lastMatch.best_job.match_score} />
                </div>
                {lastMatch.best_job.summary && (
                  <p className="mt-3 text-sm text-muted">
                    {lastMatch.best_job.summary}
                  </p>
                )}
              </div>

              <div>
                <p className="mb-2 text-sm font-medium">Other strong fits</p>
                <ul className="space-y-2">
                  {lastMatch.qualified_jobs.map((j) => (
                    <li
                      key={j.job_id}
                      className={cn(
                        cardRowClass,
                        "flex items-center justify-between px-3 py-2 text-sm",
                      )}
                    >
                      <span>
                        {j.job_title}
                        <span className="text-muted"> · {j.company}</span>
                      </span>
                      <ScorePill score={j.match_score} />
                    </li>
                  ))}
                </ul>
              </div>

              {previousMatches.length > 0 && (
                <div>
                  <p className="mb-2 text-sm font-medium">Previous match checks</p>
                  <ul className="space-y-2">
                    {previousMatches.map((entry, index) => (
                      <li
                        key={`${entry.id}-${index}`}
                        className={cn(
                          cardRowClass,
                          "flex items-center justify-between px-3 py-2 text-sm",
                        )}
                      >
                        <span>
                          {entry.job_title || "Unknown job"}
                          <span className="text-muted"> · {entry.company || "-"}</span>
                        </span>
                        <ScorePill score={entry.match_score} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </Panel>
      </div>

      <ProcessOverlay
        open={uploading}
        title="Processing CV"
        subtitle={
          uploadFileName
            ? `Working on “${uploadFileName}”. Please wait…`
            : "Please wait…"
        }
        steps={UPLOAD_STEPS}
        activeStep={uploadStep}
      />

      <ProcessOverlay
        open={!!matchingId}
        title="Matching jobs"
        subtitle={`Scoring “${matchingName}” against open roles…`}
        steps={MATCH_STEPS}
        activeStep={matchStep}
      />

      <MatchScopeDialog
        open={!!matchDialogResume}
        resumeName={
          matchDialogResume?.candidate_name ||
          matchDialogResume?.original_filename ||
          "this CV"
        }
        postedJobs={postedJobs}
        allJobs={allJobs}
        mode={matchMode}
        selectedPostedJobId={selectedPostedJobId}
        selectedAllJobId={selectedAllJobId}
        busy={!!matchingId}
        onModeChange={setMatchMode}
        onSelectedPostedJobIdChange={setSelectedPostedJobId}
        onSelectedAllJobIdChange={setSelectedAllJobId}
        onCancel={closeMatchDialog}
        onConfirm={() => {
          if (!matchDialogResume) return;
          if (matchMode === "single") {
            const chosenJobId = selectedPostedJobId || selectedAllJobId;
            if (!chosenJobId) {
              setError("Please choose a job from either list first.");
              return;
            }
            void onMatch(matchDialogResume.id, "single", chosenJobId);
            return;
          }
          if (matchMode === "posted") {
            void onMatch(matchDialogResume.id, "posted");
            return;
          }
          void onMatch(matchDialogResume.id, "all");
        }}
      />

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete this CV?"
        description={
          pendingDelete
            ? `“${pendingDelete.name}” will be permanently deleted, including all match history. This cannot be undone.`
            : ""
        }
        confirmLabel="Yes, delete"
        cancelLabel="Keep CV"
        busy={!!deletingId}
        onCancel={() => {
          if (!deletingId) setPendingDelete(null);
        }}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
