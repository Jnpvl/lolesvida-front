"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PATCH_DISPLAY } from "@/lib/ddragon";

const LINKS = [
  { href: "/", label: "Inicio", match: (path: string) => path === "/" || path.startsWith("/summoner/") },
  {
    href: "/meta",
    label: `Meta ${PATCH_DISPLAY}`,
    match: (path: string) => path === "/meta" || path.startsWith("/champion/"),
  },
  { href: "/compare", label: "Comparar", match: (path: string) => path === "/compare" },
] as const;

export function SiteNav() {
  const pathname = usePathname() || "/";

  return (
    <nav
      className="flex flex-wrap items-center gap-1 text-sm"
      aria-label="Secciones"
    >
      {LINKS.map((link) => {
        const active = link.match(pathname);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`rounded px-2.5 py-1.5 transition ${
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
