import Link from "next/link";
import { buildSummonerPath, isRiotId } from "@/lib/summoner-url";

type Props = {
  region: string;
  /** Null when Riot hides the player's name. */
  riotId: string | null;
  className?: string;
};

export function RiotLink({ region, riotId, className }: Props) {
  if (!riotId || !isRiotId(riotId)) {
    return <span className={className}>{riotId ?? "Jugador anónimo"}</span>;
  }
  return (
    <Link
      href={buildSummonerPath(region, riotId)}
      prefetch={false}
      className={className}
    >
      {riotId}
    </Link>
  );
}
