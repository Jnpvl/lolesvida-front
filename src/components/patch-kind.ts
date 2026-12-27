import type { PatchChangeKind } from "@/lib/patch-types";

export const PATCH_KIND_CLASS: Record<PatchChangeKind, string> = {
  Buff: "bg-[var(--good)]/15 text-[var(--good)]",
  Nerf: "bg-[var(--bad)]/15 text-[var(--bad)]",
  Ajuste: "border border-[var(--border)] text-[var(--muted)]",
};
