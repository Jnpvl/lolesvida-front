import Link from "next/link";
import { buildSummonerPath } from "@/lib/summoner-url";

type Props = {
  region: string;
  riotId: string;
  className?: string;
};

export function RiotLink({ region, riotId, className }: Props) {
  let href: string | null = null;
  try {
    href = buildSummonerPath(region, riotId);
  } catch {
    href = null;
  }

  if (!href) {
    return <span className={className}>{riotId}</span>;
  }

  return (
    <Link href={href} className={className}>
      {riotId}
    </Link>
  );
}
