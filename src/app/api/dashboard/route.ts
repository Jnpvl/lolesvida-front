import { NextRequest } from "next/server";
import { isPartialDashboard, loadDashboardPayload } from "@/lib/riot/dashboard";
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
    const riotId = requireRiotId(params.get("riotId"));
    const platform = requirePlatform(params.get("region"));
    const data = await loadDashboardPayload(riotId, platform);
    return jsonWithCache(data, { revalidate: isPartialDashboard(data) ? 0 : 30 });
  } catch (err) {
    return errorResponse(err);
  }
}
