type Props<T extends string> = {
  label: string;
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
  /** Show the label next to the buttons instead of only to screen readers. */
  showLabel?: boolean;
};

export function FilterGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  showLabel = false,
}: Props<T>) {
  return (
    <div className="flex max-w-full flex-wrap items-center gap-2">
      {showLabel && (
        <span
          aria-hidden
          className="text-xs uppercase tracking-wide text-[var(--muted)]"
        >
          {label}
        </span>
      )}
      <div
        className="inline-flex max-w-full flex-wrap rounded-md border border-[var(--border)] bg-[var(--bg)] p-0.5"
        role="group"
        aria-label={label}
      >
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value === option.value}
            onClick={() => onChange(option.value)}
            className={`min-h-10 min-w-10 rounded px-2.5 text-xs transition sm:min-h-9 sm:px-3 sm:text-sm ${
              value === option.value
                ? "bg-[var(--accent-solid)] text-white"
                : "text-[var(--muted)] hover:text-[var(--text)]"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
