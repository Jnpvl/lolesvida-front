import { NextRequest } from "next/server";
import {
  loadLeaderboardPayload,
  parseLeaderboardRegion,
} from "@/lib/riot/leaderboard";
import { errorResponse, jsonWithCache } from "@/lib/riot/http";
import type { LeaderboardQueue } from "@/lib/leaderboard";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  const region = parseLeaderboardRegion(request.nextUrl.searchParams.get("region"));
  const queueParam = request.nextUrl.searchParams.get("queue") ?? "Solo/Duo";
  const queue: LeaderboardQueue = queueParam === "Flex" ? "Flex" : "Solo/Duo";

  try {
    const data = await loadLeaderboardPayload(region, queue);
    return jsonWithCache(data, { revalidate: data.usingMockData ? 30 : 120 });
  } catch (err) {
    return errorResponse(err);
  }
}
