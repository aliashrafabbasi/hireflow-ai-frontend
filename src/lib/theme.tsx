"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type ThemeMode = "light" | "dark";

type ThemeContextValue = {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

const STORAGE_KEY = "hireflow-theme";
const TRANSITION_MS = 520;

function applyTheme(mode: ThemeMode) {
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(mode);
  root.style.colorScheme = mode;
}

function withThemeTransition(apply: () => void) {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  if (reduceMotion) {
    apply();
    return;
  }

  // Chromium: soft crossfade of the whole page.
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => { finished: Promise<void> };
  };
  if (typeof doc.startViewTransition === "function") {
    const transition = doc.startViewTransition(() => {
      apply();
    });
    void transition.finished.catch(() => undefined);
    return;
  }

  // Fallback: timed CSS transitions on colors / surfaces.
  root.classList.add("theme-transition");
  // Force style flush so the class applies before variable swap.
  void root.offsetWidth;
  apply();
  window.setTimeout(() => {
    root.classList.remove("theme-transition");
  }, TRANSITION_MS);
}

function readStoredTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    /* ignore */
  }
  if (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: light)").matches
  ) {
    return "light";
  }
  return "dark";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>("dark");

  useEffect(() => {
    const mode = readStoredTheme();
    setThemeState(mode);
    applyTheme(mode);
  }, []);

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode);
    withThemeTransition(() => applyTheme(mode));
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      /* ignore */
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [setTheme, theme]);

  const value = useMemo(
    () => ({ theme, toggleTheme, setTheme }),
    [theme, toggleTheme, setTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return ctx;
}

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Light mode" : "Dark mode"}
      className={
        className ??
        "inline-flex items-center gap-2 rounded-xl border border-line bg-[var(--panel)] px-3 py-2 text-sm text-muted transition duration-300 hover:border-accent/40 hover:text-text active:scale-[0.98]"
      }
    >
      <span
        aria-hidden
        className="relative inline-flex h-5 w-5 items-center justify-center overflow-hidden"
      >
        <span
          className={`absolute text-base leading-none transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isDark
              ? "translate-y-0 rotate-0 scale-100 opacity-100"
              : "-translate-y-3 rotate-45 scale-50 opacity-0"
          }`}
        >
          ☀
        </span>
        <span
          className={`absolute text-base leading-none transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isDark
              ? "translate-y-3 -rotate-45 scale-50 opacity-0"
              : "translate-y-0 rotate-0 scale-100 opacity-100"
          }`}
        >
          ☾
        </span>
      </span>
      <span className="hidden sm:inline">{isDark ? "Light" : "Dark"}</span>
    </button>
  );
}
