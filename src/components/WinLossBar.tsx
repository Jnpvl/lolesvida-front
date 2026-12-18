import { winrateOf, wrTextClass } from "@/lib/stats";

type Props = {
  wins: number;
  losses: number;
  showText?: boolean;
  className?: string;
  size?: "sm" | "md";
};

/** Green/red split for wins vs losses. */
export function WinLossBar({
  wins,
  losses,
  showText = true,
  className = "",
  size = "md",
}: Props) {
  const total = wins + losses;
  const winrate = winrateOf(wins, losses);
  const winPct = total > 0 ? (wins / total) * 100 : 0;
  const lossPct = total > 0 ? 100 - winPct : 0;
  const text = size === "sm" ? "text-[11px]" : "text-sm";
  const bar = size === "sm" ? "h-1" : "h-1.5";

  return (
    <div className={className}>
      {showText && (
        <p className={`tabular leading-tight ${text}`}>
          <span className={`font-medium ${wrTextClass(winrate)}`}>
            {winrate.toFixed(1)}% WR
          </span>
          <span className="text-[var(--muted)]">
            {" "}
            · {wins}V {losses}D
          </span>
        </p>
      )}
      <div
        className={`${showText ? "mt-1" : ""} flex ${bar} w-full overflow-hidden rounded-full bg-[var(--border)]`}
        role="img"
        aria-label={`${wins} victorias, ${losses} derrotas, ${winrate.toFixed(1)}% de victorias`}
      >
        {total > 0 && (
          <>
            <div className="h-full bg-[var(--good)]" style={{ width: `${winPct}%` }} />
            <div className="h-full bg-[var(--bad)]" style={{ width: `${lossPct}%` }} />
          </>
        )}
      </div>
    </div>
  );
}
