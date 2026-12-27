import { NextRequest } from "next/server";
import { compareFromDashboards } from "@/lib/compare";
import { loadDashboardPayload } from "@/lib/riot/dashboard";
import {
  errorResponse,
  jsonWithCache,
  requirePlatform,
  requireRiotId,
} from "@/lib/riot/http";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Two full profiles would not fit in Riot's 2-minute budget. */
const COMPARE_MATCHES = 20;

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  try {
    const sides = (["a", "b"] as const).map((side) => ({
      riotId: requireRiotId(params.get(`${side}RiotId`)),
      platform: requirePlatform(params.get(`${side}Region`)),
    }));
    const [a, b] = await Promise.all(
      sides.map(({ riotId, platform }) =>
        loadDashboardPayload(riotId, platform, {
          matchCount: COMPARE_MATCHES,
          light: true,
        }),
      ),
    );
    const partial = [a, b].some(
      (data) => data.meta.matchCount < data.meta.requestedMatches,
    );
    return jsonWithCache(
      { ...compareFromDashboards(a, b), partial },
      { revalidate: partial ? 0 : 60 },
    );
  } catch (err) {
    return errorResponse(err);
  }
}
