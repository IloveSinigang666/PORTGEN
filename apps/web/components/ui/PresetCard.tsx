import type { ReactNode } from "react";

/**
 * Playful Pro preset tile (Phase A): optional preview stage above a label.
 * Used by motion presets (hover-animated tiles), intro presets and the
 * effects slot board in later phases.
 */
export function PresetCard({
  label,
  hint,
  selected,
  onClick,
  preview,
  badge,
}: {
  label: string;
  hint?: string;
  selected: boolean;
  onClick: () => void;
  /** Preview stage content (e.g. a CSS-animated demo element). */
  preview?: ReactNode;
  badge?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`rounded-xl border p-2 text-left transition ${
        selected
          ? "border-brand-500 bg-accent-soft"
          : "border-line bg-card hover:border-line-strong hover:bg-card-hover"
      }`}
    >
      {preview ? (
        <span
          aria-hidden="true"
          className="mb-2 flex h-14 items-center justify-center overflow-hidden rounded-lg bg-surface"
        >
          {preview}
        </span>
      ) : null}
      <span className="flex items-center gap-1.5">
        <span className="block text-[13px] font-medium text-fg">{label}</span>
        {badge ? (
          <span className="rounded-full bg-accent-soft px-1.5 py-px text-[9px] font-semibold text-brand-500">
            {badge}
          </span>
        ) : null}
      </span>
      {hint ? <span className="mt-0.5 block text-xs leading-snug text-fg-faint">{hint}</span> : null}
    </button>
  );
}
