import { NextRequest } from "next/server";
import { errorResponse, jsonWithCache, requirePlatform } from "@/lib/riot/http";
import {
  loadLeaderboardPayload,
  parseLeaderboardTier,
} from "@/lib/riot/leaderboard";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  try {
    const data = await loadLeaderboardPayload(
      requirePlatform(params.get("region") ?? "la1"),
      params.get("queue") === "Flex" ? "Flex" : "Solo/Duo",
      parseLeaderboardTier(params.get("tier")),
    );
    return jsonWithCache(data, { revalidate: data.partial ? 0 : 300, swr: 600 });
  } catch (err) {
    return errorResponse(err);
  }
}
