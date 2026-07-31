"use client";

import { cn } from "@/lib/utils";

export function ProcessOverlay({
  open,
  title,
  subtitle,
  steps,
  activeStep,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  steps?: string[];
  activeStep?: number;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 animate-fade-in backdrop-blur-md"
        style={{ background: "var(--overlay)" }}
      />

      <div className="relative w-full max-w-md animate-soft-scale overflow-hidden rounded-[1.75rem] border border-line bg-[var(--panel-solid)] p-7 shadow-[var(--shadow)]">
        <div className="before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-accent/50 before:to-transparent" />

        <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl border border-accent/30 bg-accent/10">
          <span
            className="h-7 w-7 rounded-full border-2 border-accent/30 border-t-accent animate-spin"
            aria-hidden
          />
        </div>

        <h2 className="text-center font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight">
          {title}
        </h2>
        {subtitle ? (
          <p className="mt-2 text-center text-sm leading-relaxed text-muted">
            {subtitle}
          </p>
        ) : null}

        {steps && steps.length > 0 ? (
          <ol className="mt-6 space-y-2.5">
            {steps.map((step, i) => {
              const done = activeStep !== undefined && i < activeStep;
              const current = activeStep === i;
              return (
                <li
                  key={step}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition",
                    current
                      ? "border-accent/40 bg-accent/10 text-text"
                      : done
                        ? "border-line bg-white/[0.03] text-muted"
                        : "border-transparent text-muted/50",
                  )}
                >
                  <span
                    className={cn(
                      "grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold",
                      current
                        ? "bg-accent text-on-accent"
                        : done
                          ? "bg-good/20 text-good"
                          : "bg-white/5 text-muted/60",
                    )}
                  >
                    {done ? "✓" : i + 1}
                  </span>
                  <span className={cn(current && "font-medium")}>{step}</span>
                  {current ? (
                    <span className="ml-auto h-3.5 w-3.5 shrink-0 rounded-full border-2 border-accent/25 border-t-accent animate-spin" />
                  ) : null}
                </li>
              );
            })}
          </ol>
        ) : null}
      </div>
    </div>
  );
}
