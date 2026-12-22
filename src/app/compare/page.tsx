import type { Metadata } from "next";
import { CompareView } from "@/components/compare/CompareView";

export const metadata: Metadata = {
  title: "Comparar invocadores",
  description:
    "Compara dos Riot ID cara a cara: rango, WR, KDA, CS/min, racha y top campeones.",
};

export default function ComparePage() {
  return <CompareView />;
}
