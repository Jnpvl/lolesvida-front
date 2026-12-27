import Link from "next/link";
import { AssetIcon } from "@/components/AssetIcon";
import { PATCH_KIND_CLASS } from "@/components/patch-kind";
import { championPath } from "@/lib/champion-path";
import { championIconUrl, itemIconUrl } from "@/lib/ddragon";
import type { PatchChange } from "@/lib/patch-types";

type Props = { change: PatchChange; linked?: boolean };

export function PatchChangeCard({ change, linked = true }: Props) {
  const icon = change.championKey
    ? championIconUrl(change.championKey)
    : change.itemId
      ? itemIconUrl(change.itemId)
      : null;
  return (
    <article className="flex min-w-0 items-start gap-3 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-3 sm:px-4">
      <AssetIcon src={icon} alt="" size={40} rounded="md" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-medium text-[var(--text)]">
            {linked && change.championKey ? (
              <Link
                href={championPath(change.championKey)}
                prefetch={false}
                className="hover:text-[var(--accent)]"
              >
                {change.name}
              </Link>
            ) : (
              change.name
            )}
          </h3>
          <span
            className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${PATCH_KIND_CLASS[change.kind]}`}
          >
            {change.kind}
          </span>
        </div>
        {change.context && (
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">
            {change.context}
          </p>
        )}
        {change.groups.map((group, index) => (
          <div key={index} className="mt-3">
            {group.title && (
              <h4 className="text-sm font-medium text-[var(--text)]">
                {group.title}
              </h4>
            )}
            <ul className="mt-1 space-y-1 text-sm text-[var(--text)]">
              {group.lines.map((line, lineIndex) => (
                <li key={lineIndex} className="break-words leading-snug">
                  {line}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </article>
  );
}
