import type { Metadata } from "next";
import { MetaView } from "@/components/meta/MetaView";
import { PATCH_DISPLAY } from "@/lib/ddragon";

export const metadata: Metadata = {
  title: `Meta / Tier List ${PATCH_DISPLAY}`,
  description: `Tier list del parche ${PATCH_DISPLAY} por rol y cola, con counters e iconos Data Dragon.`,
};

export default function MetaPage() {
  return <MetaView />;
}
