"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./theme/ThemeToggle";

export function AppHeader({ children }: { children?: React.ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <header className="border-b border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:gap-4 sm:px-6">
        <Link
          href="/"
          className="shrink-0 text-lg font-semibold tracking-tight text-[var(--text)]"
        >
          lolesvida
        </Link>
        {isHome && children ? (
          <div className="min-w-0 flex-1">{children}</div>
        ) : (
          <div className="min-w-0 flex-1" />
        )}
        <ThemeToggle />
      </div>
    </header>
  );
}
