import type { ReactNode } from "react";

/**
 * Playful Pro empty state (Phase A): gradient blob + friendly copy.
 * Used by the effects slot board, section list and dashboard.
 */
export function EmptyState({
  title,
  hint,
  action,
}: {
  title: string;
  hint?: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-dashed border-line bg-card/40 p-6 text-center">
      <span
        aria-hidden="true"
        className="mx-auto mb-3 block h-12 w-12 rounded-2xl opacity-90"
        style={{ background: "var(--pf-accent-grad)" }}
      />
      <p className="text-[13px] font-medium text-fg">{title}</p>
      {hint ? <p className="mx-auto mt-1 max-w-[26ch] text-xs leading-snug text-fg-faint">{hint}</p> : null}
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}
