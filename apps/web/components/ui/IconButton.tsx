import type { ReactNode } from "react";

/**
 * Playful Pro icon button (Phase A): consistent 36px hit area, tooltip via
 * native title + aria-label (no dependency), soft hover. Icons are passed as
 * inline SVG children — the editor stays dependency-free.
 */
export function IconButton({
  label,
  onClick,
  children,
  danger = false,
  active = false,
  disabled = false,
}: {
  label: string;
  onClick?: () => void;
  children: ReactNode;
  danger?: boolean;
  active?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active || undefined}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition ${
        active
          ? "border-brand-500 bg-accent-soft text-brand-500"
          : danger
            ? "border-line text-fg-muted hover:border-red-400/60 hover:bg-red-500/10 hover:text-red-400"
            : "border-line text-fg-muted hover:border-line-strong hover:bg-card-hover hover:text-fg"
      } disabled:pointer-events-none disabled:opacity-40`}
    >
      {children}
    </button>
  );
}
