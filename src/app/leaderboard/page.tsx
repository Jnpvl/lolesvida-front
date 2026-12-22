import type { Metadata } from "next";
import { LeaderboardView } from "@/components/leaderboard/LeaderboardView";

export const metadata: Metadata = {
  title: "Clasificación",
  description:
    "Leaderboard de Solo/Duo y Flex por región, con tier, LP y campeones más jugados.",
};

export default function LeaderboardPage() {
  return <LeaderboardView />;
}
