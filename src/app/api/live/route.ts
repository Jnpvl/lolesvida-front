import { NextRequest } from "next/server";
import { loadDashboardPayload } from "@/lib/riot/dashboard";
import { errorResponse, jsonWithCache, parseRiotId } from "@/lib/riot/http";
import { RiotHttpError } from "@/lib/riot/errors";
import { normalizeRegion } from "@/lib/regions";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  const parsed = parseRiotId(request.nextUrl.searchParams.get("riotId"));
  if (!parsed) {
    return errorResponse(
      new RiotHttpError("Usa el formato Nombre#TAG", 400, "invalid_riot_id"),
    );
  }
  try {
    const data = await loadDashboardPayload(
      parsed.riotId,
      normalizeRegion(request.nextUrl.searchParams.get("region") ?? "la1"),
    );
    return jsonWithCache(
      {
        liveGame: data.liveGame ?? null,
        usingMockData: data.meta.usingMockData,
        dataSource: data.meta.dataSource ?? "mock",
      },
      { revalidate: 30 },
    );
  } catch (err) {
    return errorResponse(err);
  }
}
