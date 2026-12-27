"use client";

import Link from "next/link";
import { GlobalQuickSearch } from "./GlobalQuickSearch";
import { SiteNav } from "./SiteNav";
import { ThemeToggle } from "./theme/ThemeToggle";

type Props = {
  /** Home already has its own search. */
  quickSearch?: boolean;
};

export function AppHeader({ quickSearch = true }: Props) {
  return (
    <header className="border-b border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 flex-wrap items-center gap-3 sm:gap-4">
            <Link
              href="/"
              className="inline-flex min-h-10 shrink-0 items-center text-lg font-semibold tracking-tight text-[var(--text)]"
            >
              lolesvida
            </Link>
            <SiteNav />
          </div>
          <div className="shrink-0">
            <ThemeToggle />
          </div>
        </div>
        {quickSearch && <GlobalQuickSearch />}
      </div>
    </header>
  );
}
