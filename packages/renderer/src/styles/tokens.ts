/**
 * Theme token layer (plan §7.2–7.3).
 *
 * Colour tokens are registered with `@property` so they can *transition* —
 * without this, `--pf-color-*` swaps are instant jumps and the scroll-driven
 * theme morph (Phase 3) silently does nothing.
 *
 * `themeToCss()` from @pf/schema emits a `:root` block that is appended AFTER
 * these defaults, so a document's theme always wins.
 */

export const TOKEN_PROPERTIES_CSS = /* css */ `
@property --pf-color-bg      { syntax: "<color>"; inherits: true; initial-value: #0b0b0f; }
@property --pf-color-fg      { syntax: "<color>"; inherits: true; initial-value: #f5f5f7; }
@property --pf-color-muted   { syntax: "<color>"; inherits: true; initial-value: #9b9ba8; }
@property --pf-color-surface { syntax: "<color>"; inherits: true; initial-value: #15151d; }
@property --pf-color-border  { syntax: "<color>"; inherits: true; initial-value: #26262f; }
@property --pf-color-accent  { syntax: "<color>"; inherits: true; initial-value: #3b82f6; }
@property --pf-color-accent-2 { syntax: "<color>"; inherits: true; initial-value: #22d3ee; }

@property --pf-radius        { syntax: "<length>"; inherits: true; initial-value: 12px; }
@property --pf-radius-sm     { syntax: "<length>"; inherits: true; initial-value: 6px; }
@property --pf-radius-lg     { syntax: "<length>"; inherits: true; initial-value: 21px; }

@property --pf-space-scale   { syntax: "<number>"; inherits: true; initial-value: 1; }
@property --pf-max-width     { syntax: "<length>"; inherits: true; initial-value: 1120px; }
@property --pf-heading-scale { syntax: "<number>"; inherits: true; initial-value: 1; }
`;

export const TOKEN_DEFAULTS_CSS = /* css */ `
:root {
  --pf-color-bg: #0b0b0f;
  --pf-color-fg: #f5f5f7;
  --pf-color-muted: #9b9ba8;
  --pf-color-surface: #15151d;
  --pf-color-border: #26262f;
  --pf-color-accent: #3b82f6;
  --pf-color-accent-2: #22d3ee;

  --pf-font-display: ui-sans-serif, system-ui, sans-serif;
  --pf-font-body: ui-sans-serif, system-ui, sans-serif;
  --pf-font-mono: ui-monospace, monospace;

  --pf-radius: 12px;
  --pf-radius-sm: 6px;
  --pf-radius-lg: 21px;
  --pf-space-scale: 1;
  --pf-max-width: 1120px;
  --pf-heading-scale: 1;

  /* Derived rhythm. Sections scale off --pf-space-scale. */
  --pf-section-gap: calc(var(--pf-space-scale) * 7rem);
  --pf-gap: calc(var(--pf-space-scale) * 1.25rem);
  --pf-ease: cubic-bezier(0.16, 1, 0.3, 1);

  /* Buttons (theme.button remaps these via themeToCss). */
  --pf-btn-scale: 1;
  --pf-btn-primary-bg: var(--pf-color-accent);
  --pf-btn-primary-fg: #ffffff;
  --pf-btn-primary-border: transparent;
  --pf-btn-hover-transform: translateY(-1px);
  --pf-btn-hover-shadow: 0 8px 24px -8px var(--pf-color-accent);
  --pf-btn-hover-overlay: 0;
}
`;
