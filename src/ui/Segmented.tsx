type Props<T extends string | number> = {
  /** Read out by screen readers. */
  label: string;
  options: ReadonlyArray<{ id: T; label: string }>;
  value: T;
  onChange: (id: T) => void;
  disabled?: boolean;
};

/** One choice out of a few, all visible at once. */
export const Segmented = <T extends string | number>({
  label,
  options,
  value,
  onChange,
  disabled = false,
}: Props<T>) => (
  <div className="seg" role="group" aria-label={label}>
    {options.map((o) => (
      <button
        key={o.id}
        type="button"
        className={`seg-btn${o.id === value ? " active" : ""}`}
        aria-pressed={o.id === value}
        disabled={disabled}
        onClick={() => onChange(o.id)}
      >
        {o.label}
      </button>
    ))}
  </div>
);
