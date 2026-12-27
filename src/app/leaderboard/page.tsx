import type { Metadata } from "next";
import { LeaderboardView } from "@/components/leaderboard/LeaderboardView";

export const metadata: Metadata = {
  title: "Clasificación",
  description:
    "Los mejores jugadores de Solo/Duo y Flex por región, con rango, LP y maestría de campeones.",
};

export default function LeaderboardPage() {
  return <LeaderboardView />;
}
