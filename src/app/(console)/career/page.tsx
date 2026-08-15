"use client";

import { useEffect, useRef, useState } from "react";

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
import type {
  CareerAdviceResponse,
  CareerJobMatchesResponse,
  Resume,
} from "@/lib/types";
import { formatDate } from "@/lib/utils";

type Option = "existing_jobs" | "ai_career";
type Result = CareerAdviceResponse | CareerJobMatchesResponse;

export default function CareerPage() {
  const fileInput = useRef<HTMLInputElement>(null);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [uploading, setUploading] = useState(false);
  const [loadingResumes, setLoadingResumes] = useState(true);
  const [selectedResume, setSelectedResume] = useState<Resume | null>(null);
  const [option, setOption] = useState<Option | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void loadResumes();
  }, []);

  async function loadResumes() {
    setLoadingResumes(true);
    try {
      setResumes(await api.getCareerResumes());
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load your CVs");
    } finally {
      setLoadingResumes(false);
    }
  }

  async function upload(file: File) {
    setUploading(true);
    setError(null);
    try {
      const resume = await api.uploadCareerCv(file);
      setResumes((current) => [resume, ...current]);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not upload your CV");
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  async function evaluate(resume: Resume, nextOption: Option) {
    setSelectedResume(resume);
    setOption(nextOption);
    setResult(null);
    setError(null);
    try {
      setResult(await api.evaluateCareerResume(resume.id, nextOption));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not evaluate this CV");
    } finally {
      setOption(null);
    }
  }

  function closeModal() {
    if (option) return;
    setSelectedResume(null);
    setResult(null);
    setError(null);
  }

  return (
    <div>
      <PageHeader
        title="Your career center"
        subtitle="Keep your CVs in one place, then explore live jobs or AI-guided career directions."
      />
      <ErrorText message={error && !selectedResume ? error : null} />

      <Panel className="animate-fade-up">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-accent">Add a CV</p>
            <h2 className="mt-2 text-xl font-semibold">Bring your experience into focus</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">Upload a PDF and we&apos;ll extract skills for job matching and career guidance.</p>
          </div>
          <input
            ref={fileInput}
            className="hidden"
            type="file"
            accept=".pdf"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void upload(file);
            }}
          />
          <Button type="button" onClick={() => fileInput.current?.click()} disabled={uploading}>
            {uploading ? "Uploading & reading…" : "Upload PDF CV"}
          </Button>
        </div>
      </Panel>

      <Panel className="mt-6 animate-fade-up stagger-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-accent">Your uploads</p>
            <h2 className="mt-2 text-xl font-semibold">Saved CVs</h2>
          </div>
          <span className="rounded-full border border-line bg-black/[0.02] px-3 py-1 text-sm text-muted dark:bg-white/[0.03]">{resumes.length} saved</span>
        </div>

        <ScrollList className="mt-5 max-h-[min(50vh,520px)]">
          <div className="space-y-3">
            {loadingResumes ? (
              <LoadingRows />
            ) : resumes.length ? (
              resumes.map((resume) => (
                <article key={resume.id} className={`${cardRowClass} flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between`}>
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{resume.original_filename}</p>
                    <p className="mt-1 text-sm text-muted">{resume.candidate_name || "CV uploaded"} · {formatDate(resume.uploaded_at)}</p>
                    <span className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${resume.processing_status === "completed" ? "bg-good/10 text-good" : "bg-accent/10 text-accent"}`}>
                      {resume.processing_status === "completed" ? "Ready to explore" : "Processing CV"}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" variant="ghost" disabled={resume.processing_status !== "completed"} onClick={() => void evaluate(resume, "existing_jobs")}>Match jobs</Button>
                    <Button type="button" disabled={resume.processing_status !== "completed"} onClick={() => void evaluate(resume, "ai_career")}>Career guidance</Button>
                  </div>
                </article>
              ))
            ) : (
              <EmptyState message="No CVs yet. Upload a PDF to begin your career journey." />
            )}
          </div>
        </ScrollList>
      </Panel>

      {selectedResume && <EvaluationModal resume={selectedResume} option={option} result={result} error={error} onClose={closeModal} />}
    </div>
  );
}

function EvaluationModal({ resume, option, result, error, onClose }: { resume: Resume; option: Option | null; result: Result | null; error: string | null; onClose: () => void }) {
  const title = option === "existing_jobs" || (result && "qualified_jobs" in result) ? "Your matching jobs" : "Your AI career guidance";
  return <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    <button type="button" aria-label="Close results" disabled={!!option} onClick={onClose} className="absolute inset-0 cursor-default bg-[var(--overlay)]" />
    <section role="dialog" aria-modal="true" aria-labelledby="career-result-title" className="relative max-h-[88vh] w-full max-w-4xl animate-soft-scale overflow-y-auto rounded-[2rem] border border-white/20 bg-[color-mix(in_srgb,var(--panel-solid)_68%,transparent)] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.42)] backdrop-blur-3xl before:pointer-events-none before:absolute before:inset-0 before:rounded-[2rem] before:bg-gradient-to-br before:from-white/15 before:via-transparent before:to-accent/10 md:p-8">
      <div className="flex items-start justify-between gap-4 border-b border-line pb-5">
        <div><p className="text-[11px] font-medium uppercase tracking-[0.16em] text-accent">{option ? "Working on your CV" : "Career result"}</p><h2 id="career-result-title" className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold">{title}</h2><p className="mt-1 text-sm text-muted">{resume.original_filename}</p></div>
        <Button type="button" variant="ghost" disabled={!!option} onClick={onClose}>Close</Button>
      </div>
      {option ? <LoadingResult option={option} /> : error ? <ErrorText message={error} /> : result && ("career_suggestions" in result ? <CareerAdvice result={result} /> : <JobMatches result={result} />)}
    </section>
  </div>;
}

function LoadingRows() { return <div className="space-y-3">{[1, 2].map((item) => <div key={item} className="h-24 animate-pulse rounded-2xl border border-line bg-black/[0.03] dark:bg-white/[0.04]" />)}</div>; }
function LoadingResult({ option }: { option: Option }) { return <div className="grid min-h-72 place-items-center text-center"><div><span className="mx-auto grid h-14 w-14 animate-pulse place-items-center rounded-2xl bg-accent text-2xl text-on-accent shadow-[var(--glow)]">{option === "ai_career" ? "✦" : "⌘"}</span><p className="mt-5 font-semibold">{option === "ai_career" ? "AI is mapping your career paths…" : "Checking roles against your skills…"}</p><p className="mt-2 text-sm text-muted">This can take a moment. Your detailed results will appear here.</p></div></div>; }
function JobMatches({ result }: { result: CareerJobMatchesResponse }) { return <div className="pt-6"><p className="text-sm text-muted">Matches above {result.score_threshold}% from HR-posted jobs.</p><div className="mt-5 space-y-3">{result.qualified_jobs.length ? result.qualified_jobs.map((job) => <div key={job.job_id} className={`${cardRowClass} flex flex-wrap items-start justify-between gap-4 p-4`}><div><p className="font-semibold">{job.job_title}</p><p className="mt-1 text-sm text-muted">{job.company}</p><p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{job.summary}</p></div><ScorePill score={job.match_score} /></div>) : <EmptyState message="No matching jobs were found yet." />}</div></div>; }
function CareerAdvice({ result }: { result: CareerAdviceResponse }) { return <div className="grid gap-3 pt-6 md:grid-cols-2">{result.career_suggestions.map((career) => <article key={career.title} className={`${cardRowClass} p-4`}><h3 className="font-semibold text-accent">{career.title}</h3><p className="mt-2 text-sm leading-relaxed text-muted">{career.rationale}</p><Tags label="Your strengths" items={career.matching_skills} /><Tags label="Build next" items={career.skills_to_develop} /></article>)}</div>; }
function Tags({ label, items }: { label: string; items: string[] }) { return <div className="mt-4"><p className="text-[10px] uppercase tracking-[0.14em] text-muted">{label}</p><div className="mt-2 flex flex-wrap gap-1.5">{items.map((item) => <span key={item} className="rounded-full border border-accent/25 bg-accent/10 px-2 py-0.5 text-xs text-accent">{item}</span>)}</div></div>; }
