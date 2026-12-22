"use client";

import { usePathname } from "next/navigation";
import { AppHeader } from "./AppHeader";

/** Top bar on legal routes only (feature pages own their header). */
export function LegalHeader() {
  const pathname = usePathname();
  if (pathname !== "/terms" && pathname !== "/privacy") return null;
  return <AppHeader />;
}
