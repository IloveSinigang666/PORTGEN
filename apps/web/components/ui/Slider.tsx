"use client";

import { useState } from "react";

/**
 * Playful Pro slider (Phase A): branded range track + a numeric input so
 * exact values are always typable. Commit on blur/Enter keeps dragging smooth.
 */
export function Slider({
  value,
  min,
  max,
  step = 1,
  onChange,
  ariaLabel,
  format,
}: {
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  ariaLabel: string;
  /** Formats the numeric readout (defaults to the raw value). */
  format?: (value: number) => string;
}) {
  const [draft, setDraft] = useState<string | null>(null);

  function commit(): void {
    if (draft === null) return;
    const parsed = Number(draft);
    if (Number.isFinite(parsed)) {
      const clamped = Math.min(max, Math.max(min, parsed));
      onChange(clamped);
    }
    setDraft(null);
  }

  return (
    <span className="flex items-center gap-2">
      <input
        type="range"
        aria-label={ariaLabel}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="pf-ui-range h-6 flex-1 cursor-pointer"
      />
      <input
        type="number"
        aria-label={`${ariaLabel} — exact value`}
        min={min}
        max={max}
        step={step}
        value={draft ?? value}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            commit();
            event.currentTarget.blur();
          }
        }}
        className="pf-ui-num"
      />
      {format ? <span className="w-9 text-right text-xs text-fg-muted tabular-nums">{format(value)}</span> : null}
    </span>
  );
}
