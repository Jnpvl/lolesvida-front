import { NextRequest } from "next/server";
import { loadDashboardPayload } from "@/lib/riot/dashboard";
import { errorResponse, jsonWithCache, parseRiotId } from "@/lib/riot/http";
import { RiotHttpError } from "@/lib/riot/errors";
import { normalizeRegion } from "@/lib/regions";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  const riotId = request.nextUrl.searchParams.get("riotId");
  const region = request.nextUrl.searchParams.get("region") ?? "la1";
  const parsed = parseRiotId(riotId);
  if (!parsed) {
    return errorResponse(
      new RiotHttpError("Usa el formato Nombre#TAG", 400, "invalid_riot_id"),
    );
  }

  try {
    const data = await loadDashboardPayload(parsed.riotId, normalizeRegion(region));
    return jsonWithCache(data, { revalidate: data.meta.usingMockData ? 30 : 60 });
  } catch (err) {
    return errorResponse(err);
  }
}
