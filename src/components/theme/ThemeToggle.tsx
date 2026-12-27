"use client";

import { useEffect, useState } from "react";
import { useTheme } from "./ThemeProvider";

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isDark = theme === "dark";

  if (!mounted) {
    return (
      <span className="inline-flex h-10 w-[6.5rem] rounded-md border border-[var(--border)] bg-[var(--surface)]" />
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={
        isDark ? "Oscuro, cambiar a modo claro" : "Claro, cambiar a modo oscuro"
      }
      className="inline-flex h-10 items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)] transition hover:border-[var(--accent)]"
    >
      <span className="text-[var(--muted)]">{isDark ? "Oscuro" : "Claro"}</span>
      <span
        className="relative h-4 w-7 rounded-full bg-[var(--border)]"
        aria-hidden
      >
        <span
          className={`absolute top-0.5 h-3 w-3 rounded-full bg-[var(--accent)] transition ${
            isDark ? "left-3.5" : "left-0.5"
          }`}
        />
      </span>
    </button>
  );
}
