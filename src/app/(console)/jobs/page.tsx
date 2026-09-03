"use client";

import { FormEvent, useEffect, useState } from "react";

import { ConfirmDialog } from "@/components/ConfirmDialog";
import {
  Button,
  EmptyState,
  ErrorText,
  Field,
  inputClass,
  PageHeader,
  Panel,
  ScrollList,
  cardRowClass,
} from "@/components/ui";
import { ApiError, api } from "@/lib/api";
import { pageSlice, Pagination } from "@/lib/pagination";
import type { Job } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";

const PAGE_SIZE = 10;

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [page, setPage] = useState(1);
  const [scope, setScope] = useState<"all" | "my">("all");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [description, setDescription] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{
    id: string;
    title: string;
  } | null>(null);

  async function load(nextScope: "all" | "my" = scope) {
    try {
      const list = await api.getJobs(nextScope);
      setJobs(list);
      setError(null);
      setSelectedId((prev) => {
        if (prev && list.some((j) => j.id === prev)) return prev;
        return null;
      });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load jobs");
    }
  }

  useEffect(() => {
    void load(scope);
  }, [scope]);

  useEffect(() => {
    const maxPage = Math.max(1, Math.ceil(jobs.length / PAGE_SIZE));
    if (page > maxPage) setPage(maxPage);
  }, [jobs.length, page]);

  const pageItems = pageSlice(jobs, page, PAGE_SIZE);
  const selected = jobs.find((j) => j.id === selectedId) || null;

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const created = await api.createJob({ title, company, description });
      setTitle("");
      setCompany("");
      setDescription("");
      await load();
      setSelectedId(created.id);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Create failed");
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    setError(null);
    try {
      await api.deleteJob(pendingDelete.id);
      if (selectedId === pendingDelete.id) setSelectedId(null);
      setPendingDelete(null);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  }

  async function onAnalyze(id: string) {
    setAnalyzing(true);
    setError(null);
    try {
      const result = await api.analyzeJob(id);
      setJobs((prev) =>
        prev.map((j) =>
          j.id === id ? { ...j, skills: result.skills } : j,
        ),
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Analyze failed");
    } finally {
      setAnalyzing(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Jobs"
        subtitle="Create a role, then click any job to view full details and extracted skills."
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
          All jobs
        </Button>
        <Button
          type="button"
          variant={scope === "my" ? "primary" : "ghost"}
          onClick={() => {
            setPage(1);
            setScope("my");
          }}
        >
          Your jobs
        </Button>
      </div>

      <ErrorText message={error} />

      <div className="mt-4 grid gap-6 xl:grid-cols-12">
        <Panel className="animate-fade-up xl:col-span-3">
          <h2 className="mb-4 text-lg font-semibold">Add job</h2>
          <form onSubmit={onCreate} className="space-y-4">
            <Field label="Title">
              <input
                className={inputClass}
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </Field>
            <Field label="Company">
              <input
                className={inputClass}
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
              />
            </Field>
            <Field label="Description">
              <textarea
                className={`${inputClass} min-h-32 resize-y`}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </Field>
            <Button type="submit" disabled={busy} className="w-full">
              {busy ? "Saving…" : "Save job"}
            </Button>
          </form>
        </Panel>

        <Panel className="animate-fade-up stagger-2 flex max-h-[calc(100vh-11rem)] flex-col xl:col-span-4">
          <h2 className="mb-4 shrink-0 text-lg font-semibold">
            {scope === "my" ? "Your jobs" : "All jobs"} ({jobs.length})
          </h2>
          {jobs.length === 0 ? (
            <EmptyState message="No jobs yet. Add one on the left to get started." />
          ) : (
            <ScrollList className="min-h-0 flex-1">
              <ul className="space-y-2">
                {pageItems.map((job) => {
                  const active = selectedId === job.id;
                  return (
                    <li key={job.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedId(job.id)}
                        className={cn(
                          "w-full px-4 py-3 text-left",
                          cardRowClass,
                          active &&
                            "border-accent bg-accent/15 shadow-[0_0_20px_rgba(96,205,255,0.1)]",
                        )}
                      >
                        <p className="font-semibold">{job.title}</p>
                        <p className="text-sm text-muted">{job.company}</p>
                        <p className="mt-1 text-xs text-muted">
                          Posted by: {job.created_by_name || "Unknown"}
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          {job.skills?.length
                            ? `${job.skills.length} skills`
                            : "No skills yet"}
                          {" · "}
                          {formatDate(job.created_at)}
                        </p>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </ScrollList>
          )}
          <div className="shrink-0">
            <Pagination
              page={page}
              pageSize={PAGE_SIZE}
              total={jobs.length}
              onChange={(p) => {
                setPage(p);
              }}
            />
          </div>
        </Panel>

        <Panel className="animate-fade-up stagger-3 flex max-h-[calc(100vh-11rem)] flex-col xl:col-span-5">
          <h2 className="mb-4 shrink-0 text-lg font-semibold">Job details</h2>
          {!selected ? (
            <EmptyState message="Select a job from the list to view full details." />
          ) : (
            <ScrollList className="min-h-0 flex-1">
              <div className="animate-soft-scale space-y-5">
                <div>
                  <p className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight">
                    {selected.title}
                  </p>
                  <p className="mt-1 text-base text-accent">{selected.company}</p>
                  <p className="mt-2 text-xs text-muted">
                    Posted by: {selected.created_by_name || "Unknown"}
                  </p>
                  <p className="mt-2 text-xs text-muted">
                    Added {formatDate(selected.created_at)}
                    {selected.updated_at !== selected.created_at
                      ? ` · Updated ${formatDate(selected.updated_at)}`
                      : ""}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={analyzing}
                    onClick={() => void onAnalyze(selected.id)}
                  >
                    {analyzing ? "Analyzing…" : "Re-analyze skills"}
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    onClick={() =>
                      setPendingDelete({
                        id: selected.id,
                        title: selected.title,
                      })
                    }
                  >
                    Delete
                  </Button>
                </div>

                <div>
                  <p className="mb-2 text-xs font-medium uppercase tracking-[0.16em] text-muted">
                    Required skills
                    {selected.skills?.length
                      ? ` (${selected.skills.length})`
                      : ""}
                  </p>
                  {selected.skills?.length ? (
                    <div className="flex flex-wrap gap-2">
                      {selected.skills.map((s) => (
                        <span
                          key={s}
                          className="rounded-full border border-accent/30 bg-accent/10 px-2.5 py-1 text-xs text-accent transition hover:scale-105"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted">
                      No skills extracted yet. Click Re-analyze skills.
                    </p>
                  )}
                </div>

                <div>
                  <p className="mb-2 text-xs font-medium uppercase tracking-[0.16em] text-muted">
                    Full description
                  </p>
                  <div className="rounded-2xl border border-line bg-white/[0.03] p-4">
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted">
                      {selected.description}
                    </p>
                  </div>
                </div>
              </div>
            </ScrollList>
          )}
        </Panel>
      </div>

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete this job?"
        description={
          pendingDelete
            ? `“${pendingDelete.title}” will be permanently deleted, including related match results.`
            : ""
        }
        confirmLabel="Yes, delete"
        cancelLabel="Keep job"
        busy={deleting}
        onCancel={() => {
          if (!deleting) setPendingDelete(null);
        }}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
