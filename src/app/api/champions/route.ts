import { loadChampionIndex } from "@/lib/riot/ddragon-index";
import { RiotHttpError } from "@/lib/riot/errors";
import { errorResponse, jsonWithCache } from "@/lib/riot/http";

export const dynamic = "force-dynamic";

/** Champion names for the quick search, straight from Data Dragon. */
export async function GET() {
  const index = await loadChampionIndex();
  if (!index) {
    return errorResponse(
      new RiotHttpError("Data Dragon no respondió.", 502, "catalog_unavailable"),
    );
  }
  return jsonWithCache(
    { champions: index.list.map(({ key, name }) => ({ key, name })) },
    { revalidate: 86_400 },
  );
}
