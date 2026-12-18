"use client";

import { usePathname } from "next/navigation";
import { AppHeader } from "./AppHeader";

/** Top bar with theme toggle on legal routes only (dashboard owns its own header). */
export function LegalHeader() {
  const pathname = usePathname();
  if (pathname !== "/terms" && pathname !== "/privacy") return null;
  return <AppHeader />;
}
