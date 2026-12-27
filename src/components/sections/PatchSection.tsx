import Link from "next/link";
import { AssetIcon } from "@/components/AssetIcon";
import { PATCH_KIND_CLASS } from "@/components/patch-kind";
import type { DashboardResponse } from "@/lib/api";
import { championPath } from "@/lib/champion-path";
import { championIconUrl } from "@/lib/ddragon";
import { verdictLabel } from "@/lib/labels";

type Props = { patch: DashboardResponse["patchImpact"] };

const VERDICT_CLASS = {
  helps: "text-[var(--good)]",
  hurts: "text-[var(--bad)]",
  mixed: "text-[var(--warn)]",
  neutral: "text-[var(--text)]",
};

export function PatchSection({ patch }: Props) {
  const { relevantChanges } = patch;
  return (
    <section>
      <h2 className="text-lg font-semibold text-[var(--text)]">
        {patch.patchVersion ? `Parche ${patch.patchVersion}` : "Parche"}
      </h2>
      <p className="mt-1 text-sm text-[var(--muted)]">
        Cambios oficiales de Riot cruzados con tus mains.
      </p>

      {relevantChanges.length > 0 && (
        <p
          className={`mt-4 text-2xl font-semibold ${VERDICT_CLASS[patch.verdict]}`}
        >
          {verdictLabel(patch.verdict)}
        </p>
      )}
      <p className="mt-2 max-w-2xl text-sm text-[var(--text)]">
        {patch.verdictText}
      </p>

      {relevantChanges.length > 0 && (
        <ul className="mt-5 space-y-3">
          {relevantChanges.map((change) => (
            <li
              key={change.championKey}
              className="flex items-start gap-3 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-3"
            >
              <AssetIcon
                src={championIconUrl(change.championKey)}
                alt=""
                size={36}
                rounded="md"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={championPath(change.championKey)}
                    className="font-medium text-[var(--text)] hover:text-[var(--accent)]"
                  >
                    {change.championName}
                  </Link>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${PATCH_KIND_CLASS[change.kind]}`}
                  >
                    {change.kind}
                  </span>
                </div>
                <ul className="mt-1.5 space-y-1 text-sm text-[var(--muted)]">
                  {change.lines.map((line, index) => (
                    <li key={index}>{line}</li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      )}

      {relevantChanges.length > 0 && (
        <p className="mt-4 text-xs text-[var(--muted)]">
          Riot no publica etiquetas de buff o nerf: lolesvida las calcula con los
          números de antes y después.
        </p>
      )}
      <a
        href={patch.sourceUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex min-h-10 items-center text-sm text-[var(--accent)] underline-offset-4 hover:underline"
      >
        Ver las notas oficiales de Riot
      </a>
    </section>
  );
}
