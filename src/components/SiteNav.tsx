"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PATCH_DISPLAY } from "@/lib/ddragon";

const LINKS = [
  {
    href: "/",
    label: "Inicio",
    match: (path: string) => path === "/" || path.startsWith("/summoner/"),
  },
  {
    href: "/meta",
    label: `Meta ${PATCH_DISPLAY}`,
    match: (path: string) => path === "/meta" || path.startsWith("/champion/"),
  },
  {
    href: "/leaderboard",
    label: "Clasificación",
    match: (path: string) => path === "/leaderboard",
  },
  {
    href: "/patch",
    label: `Parche ${PATCH_DISPLAY}`,
    match: (path: string) => path === "/patch",
  },
  {
    href: "/compare",
    label: "Comparar",
    match: (path: string) => path === "/compare",
  },
] as const;

export function SiteNav() {
  const pathname = usePathname() || "/";

  return (
    <nav
      className="flex max-w-full flex-wrap items-center gap-0.5 text-sm sm:gap-1"
      aria-label="Secciones"
    >
      {LINKS.map((link) => {
        const active = link.match(pathname);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`rounded px-2 py-1.5 transition sm:px-2.5 ${
              active
                ? "bg-[var(--accent)]/10 font-medium text-[var(--accent)]"
                : "text-[var(--muted)] hover:text-[var(--text)]"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
