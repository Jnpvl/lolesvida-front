"use client";

import Link from "next/link";
import { GlobalQuickSearch } from "./GlobalQuickSearch";
import { SiteNav } from "./SiteNav";
import { ThemeToggle } from "./theme/ThemeToggle";

export function AppHeader({ children }: { children?: React.ReactNode }) {
  return (
    <header className="border-b border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 flex-wrap items-center gap-3 sm:gap-4">
            <Link
              href="/"
              className="shrink-0 text-lg font-semibold tracking-tight text-[var(--text)]"
            >
              lolesvida
            </Link>
            <SiteNav />
          </div>
          <div className="shrink-0">
            <ThemeToggle />
          </div>
        </div>
        <div className="w-full min-w-0">
          {children ?? <GlobalQuickSearch />}
        </div>
      </div>
    </header>
  );
}
