"use client";

import { createContext, useContext, type ReactNode } from "react";

const PatchContext = createContext<string | null>(null);

/** Official patch name (e.g. 26.24) read on the server. Null when unknown. */
export function PatchProvider({
  version,
  children,
}: {
  version: string | null;
  children: ReactNode;
}) {
  return (
    <PatchContext.Provider value={version}>{children}</PatchContext.Provider>
  );
}

export function usePatchLabel(): string {
  const version = useContext(PatchContext);
  return version ? `Parche ${version}` : "Parche";
}
