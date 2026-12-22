import type { Metadata } from "next";
import { PatchNotesView } from "@/components/patch/PatchNotesView";
import { PATCH_DISPLAY } from "@/lib/ddragon";

export const metadata: Metadata = {
  title: `Parche ${PATCH_DISPLAY}`,
  description: `Notas del parche ${PATCH_DISPLAY}: buffs, nerfs, ajustes e ítems con impacto en el meta.`,
};

export default function PatchPage() {
  return <PatchNotesView />;
}
