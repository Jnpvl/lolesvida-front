import { DashboardResponse } from "@/lib/api";
import { pickSoloFlex } from "@/lib/ranks";
import { RankBadge } from "./RankBadge";
import { DataSourceBadge } from "./DataSourceBadge";
import { ShareActions } from "./ShareActions";

type Props = {
  data: DashboardResponse;
  onRefresh: () => void;
  cooling: boolean;
  coolLeft: number;
  loading: boolean;
};

export function PlayerStrip({
  data,
  onRefresh,
  cooling,
  coolLeft,
  loading,
}: Props) {
  const { solo, flex } = pickSoloFlex(data.rank ?? []);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-semibold text-[var(--text)]">
            {data.meta.riotId}
          </h1>
          <span className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
            {data.meta.region}
          </span>
          <span className="rounded border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-2 py-0.5 text-xs font-medium tabular text-[var(--accent)]">
            Patch {data.meta.patchVersion}
          </span>
          <span className="text-xs tabular text-[var(--muted)]">
            {data.meta.matchCount} partidas
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <RankBadge entry={solo} queueFallbackLabel="Solo/Duo" />
          <RankBadge entry={flex} queueFallbackLabel="Flex" />
        </div>

        <DataSourceBadge
          usingMockData={
            data.meta.usingMockData || data.meta.dataSource === "mock"
          }
        />
      </div>

      <div className="flex shrink-0 flex-col items-stretch gap-2 sm:items-end">
        <button
          type="button"
          onClick={onRefresh}
          disabled={cooling || loading}
          className="h-9 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)] hover:border-[var(--accent)] disabled:opacity-50"
        >
          {cooling ? `Actualizar (${coolLeft}s)` : "Actualizar"}
        </button>
        <ShareActions data={data} />
      </div>
    </div>
  );
}
