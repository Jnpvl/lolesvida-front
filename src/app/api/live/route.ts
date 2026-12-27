import { NextRequest } from "next/server";
import {
  errorResponse,
  jsonWithCache,
  requirePlatform,
  requireRiotId,
} from "@/lib/riot/http";
import { loadLivePayload } from "@/lib/riot/live";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  try {
    const riotId = requireRiotId(params.get("riotId"));
    const platform = requirePlatform(params.get("region"));
    return jsonWithCache(await loadLivePayload(riotId, platform), {
      revalidate: 30,
    });
  } catch (err) {
    return errorResponse(err);
  }
}
