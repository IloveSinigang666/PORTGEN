import type { ReactNode } from "react";

/**
 * Playful Pro field (Phase A): 13px label, 36px-class control, optional hint.
 * Wrapping <label> gives every control a free accessible name.
 */
export function Field({
  label,
  hint,
  action,
  children,
}: {
  label: string;
  hint?: string;
  /** Right-aligned extra control next to the label (e.g. a reset button). */
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-medium text-fg">{label}</span>
        {action}
      </span>
      <span className="mt-1.5 block">{children}</span>
      {hint ? <span className="mt-1 block text-xs leading-snug text-fg-faint">{hint}</span> : null}
    </label>
  );
}
