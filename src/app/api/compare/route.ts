import { NextRequest } from "next/server";
import { compareFromDashboards } from "@/lib/compare";
import { hasMissingMatches, loadDashboardPayload } from "@/lib/riot/dashboard";
import {
  errorResponse,
  jsonWithCache,
  requirePlatform,
  requireRiotId,
} from "@/lib/riot/http";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  try {
    const sides = (["a", "b"] as const).map((side) => ({
      riotId: requireRiotId(params.get(`${side}RiotId`)),
      platform: requirePlatform(params.get(`${side}Region`)),
    }));
    const [a, b] = await Promise.all(
      sides.map(({ riotId, platform }) =>
        loadDashboardPayload(riotId, platform, { light: true }),
      ),
    );
    return jsonWithCache(compareFromDashboards(a, b), {
      revalidate: [a, b].some(hasMissingMatches) ? 0 : 60,
    });
  } catch (err) {
    return errorResponse(err);
  }
}
