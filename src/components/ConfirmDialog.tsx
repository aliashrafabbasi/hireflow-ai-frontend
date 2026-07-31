"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui";
import { cn } from "@/lib/utils";

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  busy = false,
  tone = "danger",
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  busy?: boolean;
  tone?: "danger" | "primary";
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
        className={cn(
          "relative w-full max-w-md animate-soft-scale overflow-hidden rounded-[1.75rem] border border-line",
          "bg-[var(--panel-solid)] p-6 shadow-[var(--shadow)]",
          "before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-px",
          tone === "danger"
            ? "before:bg-gradient-to-r before:from-transparent before:via-rose-400/60 before:to-transparent"
            : "before:bg-gradient-to-r before:from-transparent before:via-accent/60 before:to-transparent",
        )}
      >
        <div
          aria-hidden
          className={cn(
            "mb-4 grid h-12 w-12 place-items-center rounded-2xl border text-lg",
            tone === "danger"
              ? "border-rose-400/30 bg-rose-500/15 text-low"
              : "border-accent/30 bg-accent/15 text-accent",
          )}
        >
          !
        </div>

        <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight">
          {title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>

        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            disabled={busy}
            onClick={onCancel}
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant={tone === "danger" ? "danger" : "primary"}
            disabled={busy}
            onClick={onConfirm}
          >
            {busy ? "Please wait…" : confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
