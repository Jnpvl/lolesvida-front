"use client";

import { usePathname } from "next/navigation";
import { AppHeader } from "./AppHeader";

/** Top bar with theme toggle on non-home routes. */
export function LegalHeader() {
  const pathname = usePathname();
  if (pathname === "/") return null;
  return <AppHeader />;
}
