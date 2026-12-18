type Props = {
  /** Stable slot id for future AdSense mapping (never a real publisher id here). */
  slotId: string;
  /** Optional label for a11y when ads are enabled. */
  label?: string;
  className?: string;
};

/**
 * Reserved ad placement. With NEXT_PUBLIC_ADS_ENABLED=false (default):
 * renders nothing — no empty boxes, no third-party scripts, no CLS.
 * When enabled later: keeps a fixed min-height so layout does not jump.
 */
export function AdSlot({ slotId, label = "Anuncio", className = "" }: Props) {
  const enabled =
    process.env.NEXT_PUBLIC_ADS_ENABLED === "true" ||
    process.env.NEXT_PUBLIC_ADS_ENABLED === "1";

  if (!enabled) {
    return null;
  }

  return (
    <aside
      data-ad-slot={slotId}
      aria-label={label}
      className={`flex min-h-[90px] w-full items-center justify-center rounded-md border border-dashed border-[var(--border)] bg-[var(--surface)] text-xs text-[var(--muted)] ${className}`}
    >
      {/* Placeholder only — no AdSense script or real unit ids until approved. */}
      <span>Espacio publicitario ({slotId})</span>
    </aside>
  );
}

export function adsEnabled(): boolean {
  return (
    process.env.NEXT_PUBLIC_ADS_ENABLED === "true" ||
    process.env.NEXT_PUBLIC_ADS_ENABLED === "1"
  );
}
