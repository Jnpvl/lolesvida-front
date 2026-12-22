import { NextRequest } from "next/server";
import { compareFromDashboards } from "@/lib/compare";
import { loadDashboardPayload } from "@/lib/riot/dashboard";
import { errorResponse, jsonWithCache, parseRiotId } from "@/lib/riot/http";
import { RiotHttpError } from "@/lib/riot/errors";
import { normalizeRegion } from "@/lib/regions";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  const a = parseRiotId(request.nextUrl.searchParams.get("aRiotId"));
  const b = parseRiotId(request.nextUrl.searchParams.get("bRiotId"));
  if (!a || !b) {
    return errorResponse(
      new RiotHttpError(
        "Usa el formato Nombre#TAG en ambos lados",
        400,
        "invalid_riot_id",
      ),
    );
  }

  try {
    const [dashA, dashB] = await Promise.all([
      loadDashboardPayload(
        a.riotId,
        normalizeRegion(request.nextUrl.searchParams.get("aRegion") ?? "la1"),
      ),
      loadDashboardPayload(
        b.riotId,
        normalizeRegion(request.nextUrl.searchParams.get("bRegion") ?? "kr"),
      ),
    ]);
    const result = compareFromDashboards(dashA, dashB);
    return jsonWithCache(
      {
        ...result,
        usingMockData: dashA.meta.usingMockData || dashB.meta.usingMockData,
        dataSource:
          dashA.meta.dataSource === "riot" && dashB.meta.dataSource === "riot"
            ? "riot"
            : "mock",
      },
      { revalidate: 60 },
    );
  } catch (err) {
    return errorResponse(err);
  }
}
