"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  Button,
  ErrorText,
  Field,
  inputClass,
  PageHeader,
  Panel,
} from "@/components/ui";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export default function AdminSettingsPage() {
  const { isAdmin, loading } = useAuth();
  const router = useRouter();
  const [threshold, setThreshold] = useState(50);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && !isAdmin) router.replace("/dashboard");
  }, [loading, isAdmin, router]);

  useEffect(() => {
    if (!isAdmin) return;
    (async () => {
      try {
        const s = await api.getSettings();
        setThreshold(s.match_score_threshold);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Failed to load");
      }
    })();
  }, [isAdmin]);

  async function onSave(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      const s = await api.updateSettings(Number(threshold));
      setThreshold(s.match_score_threshold);
      setSaved(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  if (!isAdmin) return null;

  return (
    <div>
      <PageHeader
        title="Settings"
        subtitle="Admin-only — control when a candidate counts as qualified."
      />

      <Panel className="max-w-xl">
        <form onSubmit={onSave} className="space-y-5">
          <Field label="Match score threshold (0–100)">
            <input
              className={inputClass}
              type="number"
              min={0}
              max={100}
              step={1}
              required
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
            />
          </Field>
          <p className="text-sm text-muted">
            Auto-match returns jobs with score ≥ this value in{" "}
            <code className="rounded bg-white/5 px-1 text-accent">qualified_jobs</code>.
          </p>
          <ErrorText message={error} />
          {saved && (
            <p className="rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-3 py-2 text-sm text-good">
              Saved.
            </p>
          )}
          <Button type="submit" disabled={busy}>
            {busy ? "Saving…" : "Save threshold"}
          </Button>
        </form>
      </Panel>
    </div>
  );
}
