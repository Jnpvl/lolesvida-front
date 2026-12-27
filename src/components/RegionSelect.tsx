import { SEARCH_REGIONS } from "@/lib/regions";

type Props = {
  value: string;
  onChange: (region: string) => void;
  label?: string;
  className?: string;
};

export function RegionSelect({
  value,
  onChange,
  label = "Región",
  className = "",
}: Props) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      aria-label={label}
      className={`h-10 rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)] ${className}`}
    >
      {SEARCH_REGIONS.map((region) => (
        <option key={region.value} value={region.value}>
          {region.label}
        </option>
      ))}
    </select>
  );
}
