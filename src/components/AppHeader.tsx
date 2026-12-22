"use client";

import Link from "next/link";
import { SiteNav } from "./SiteNav";
import { ThemeToggle } from "./theme/ThemeToggle";

export function AppHeader({ children }: { children?: React.ReactNode }) {
  return (
    <header className="border-b border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:gap-4 sm:px-6">
        <div className="flex min-w-0 flex-wrap items-center gap-3 sm:gap-4">
          <Link
            href="/"
            className="shrink-0 text-lg font-semibold tracking-tight text-[var(--text)]"
          >
            lolesvida
          </Link>
          <SiteNav />
        </div>
        {children ? (
          <div className="w-full min-w-0 sm:flex-1">{children}</div>
        ) : (
          <div className="hidden min-w-0 sm:block sm:flex-1" />
        )}
        <div className="shrink-0 self-start sm:self-auto">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
