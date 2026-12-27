import { riotGet } from "./client";
import { invalidRiotIdError, RiotHttpError } from "./errors";
import { regionalUrl } from "./routing";
import type { RiotAccount } from "./types";

export async function loadAccount(
  riotId: string,
  platform: string,
): Promise<RiotAccount> {
  const hash = riotId.lastIndexOf("#");
  if (hash <= 0) throw invalidRiotIdError();
  const gameName = riotId.slice(0, hash).trim();
  const tagLine = riotId.slice(hash + 1).trim();
  const account = await riotGet<RiotAccount>(
    regionalUrl(
      platform,
      `/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(gameName)}/${encodeURIComponent(tagLine)}`,
    ),
    { ttlSeconds: 300, allow404: true },
  );
  if (!account) {
    throw new RiotHttpError("Jugador no encontrado.", 404, "riot_not_found", {
      subject: riotId,
    });
  }
  return account;
}
