"use client";

import { usePathname } from "next/navigation";
import { AppHeader } from "./AppHeader";

/** Top bar on legal routes only (dashboard / meta / compare own their header). */
export function LegalHeader() {
  const pathname = usePathname();
  if (pathname !== "/terms" && pathname !== "/privacy") return null;
  return <AppHeader />;
}
