"use client";

/**
 * Playful Pro segmented control (Phase A): replaces dropdowns for 2–4 fixed
 * options (device, quality, triggers). Radiogroup semantics without the
 * arrow-key plumbing — tab + enter/space is enough at these sizes.
 */
export function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
}: {
  value: T;
  options: ReadonlyArray<{ value: T; label: string; hint?: string }>;
  onChange: (value: T) => void;
  ariaLabel: string;
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex rounded-xl border border-line bg-card p-1"
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            title={option.hint}
            onClick={() => onChange(option.value)}
            className={`rounded-lg px-3 py-1.5 text-[13px] font-medium transition ${
              active
                ? "bg-brand-500 text-white shadow-sm"
                : "text-fg-muted hover:bg-card-hover hover:text-fg"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
