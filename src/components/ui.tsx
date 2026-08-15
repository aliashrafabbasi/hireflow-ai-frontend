import { cn } from "@/lib/utils";
import { forwardRef, type HTMLAttributes, type ReactNode } from "react";

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="animate-fade-up mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-text md:text-[2.6rem]">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted md:text-base">
            {subtitle}
          </p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

export function Panel({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLElement> & {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-3xl border border-line bg-[var(--panel)] p-5 shadow-[var(--shadow)] backdrop-blur-xl transition duration-300",
        "hover:border-accent/30 hover:shadow-[var(--shadow)]",
        "before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-accent/40 before:to-transparent",
        className,
      )}
      {...props}
    >
      {children}
    </section>
  );
}

/** Shared interactive list / filter row */
export const cardRowClass =
  "rounded-2xl border border-line bg-black/[0.02] transition duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:bg-[var(--card-hover)] hover:shadow-[var(--glow)] dark:bg-white/[0.03]";

export function Button({
  children,
  variant = "primary",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "danger";
}) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition duration-200 disabled:cursor-not-allowed disabled:opacity-50 active:scale-[0.98]",
        variant === "primary" &&
          "bg-accent text-on-accent shadow-[var(--glow)] hover:bg-accent-deep",
        variant === "ghost" &&
          "border border-line bg-black/[0.02] text-text hover:border-accent/40 hover:bg-[var(--card-hover)] hover:text-accent dark:bg-white/3",
        variant === "danger" &&
          "border border-rose-500/30 bg-rose-500/10 text-low hover:border-rose-400/50 hover:bg-rose-500/20",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
        {label}
      </span>
      {children}
    </label>
  );
}

export const inputClass =
  "w-full rounded-xl border border-line bg-[var(--input)] px-3.5 py-2.5 text-sm text-text outline-none transition duration-200 placeholder:text-muted/60 hover:border-accent/30 focus:border-accent/55 focus:ring-2 focus:ring-accent/20";

export function ScorePill({ score }: { score: number }) {
  const tone =
    score >= 80
      ? "bg-emerald-400/15 text-good ring-1 ring-emerald-400/30"
      : score >= 50
        ? "bg-amber-400/15 text-mid ring-1 ring-amber-400/30"
        : "bg-rose-400/15 text-low ring-1 ring-rose-400/30";
  return (
    <span
      data-testid="score-pill"
      data-score={Math.round(score)}
      className={cn(
        "rounded-full px-2.5 py-1 text-xs font-semibold transition duration-200",
        tone,
      )}
    >
      {Math.round(score)}%
    </span>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="animate-soft-scale rounded-2xl border border-dashed border-line bg-white/[0.02] px-4 py-10 text-center text-sm text-muted">
      {message}
    </div>
  );
}

/** List area that scrolls inside the panel — not the whole page */
export const ScrollList = forwardRef<
  HTMLDivElement,
  { children: ReactNode; className?: string }
>(function ScrollList({ children, className }, ref) {
  return (
    <div
      ref={ref}
      className={cn(
        "min-h-0 overflow-y-auto overscroll-contain pr-1",
        "[scrollbar-width:thin] [scrollbar-color:rgba(96,205,255,0.35)_transparent]",
        className ?? "max-h-[min(58vh,560px)]",
      )}
    >
      {children}
    </div>
  );
});

export function ErrorText({ message }: { message?: string | null }) {
  if (!message) return null;
  return (
    <p
      data-testid="page-error"
      role="alert"
      className="animate-fade-in rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-low"
    >
      {message}
    </p>
  );
}
