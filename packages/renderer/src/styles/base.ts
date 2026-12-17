/** Reset, typography, layout primitives. Class names are `pf-` prefixed (R4). */
export const BASE_CSS = /* css */ `
/* The reset is scoped to the document root, NOT universal: this stylesheet is
   injected unlayered into whatever page mounts <Document> (editor canvas,
   landing hero demo, exported file), and unlayered CSS beats every layered
   Tailwind utility — a bare universal margin: 0 reset once killed mx-auto and
   mt-* on the whole landing page the moment the hero demo hydrated. */
.pf-document,
.pf-document *,
.pf-document *::before,
.pf-document *::after {
  box-sizing: border-box;
}

.pf-document,
.pf-document * {
  margin: 0;
}

/* Export shells mount the document straight in <body> with no reset of their
   own, so the body margin is zeroed here to keep exported pages flush. Host
   pages already do this (Tailwind preflight), making it a no-op there. */
body {
  margin: 0;
}

.pf-document {
  min-height: 100dvh;
  background: var(--pf-color-bg);
  color: var(--pf-color-fg);
  font-family: var(--pf-font-body);
  font-size: calc(1.0625rem * var(--pf-body-scale, 1));
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

.pf-document ::selection {
  background: var(--pf-color-accent);
  color: #fff;
}

.pf-document :focus-visible {
  outline: 2px solid var(--pf-color-accent);
  outline-offset: 3px;
  border-radius: var(--pf-radius-sm);
}

.pf-document img {
  display: block;
  max-width: 100%;
}

.pf-container {
  width: 100%;
  max-width: var(--pf-max-width);
  margin-inline: auto;
  padding-inline: clamp(1.25rem, 4vw, 2.5rem);
}

.pf-section {
  padding-block: var(--pf-section-gap);
  position: relative;
}

.pf-section:first-child {
  padding-block-start: clamp(var(--pf-space-scale) * 2rem, 8vh, var(--pf-space-scale) * 5rem);
}

/* ---- typography ---- */

.pf-display,
.pf-document h1,
.pf-document h2,
.pf-document h3 {
  font-family: var(--pf-font-display);
  text-wrap: balance;
}

.pf-document h1 {
  font-size: calc(3.4rem * var(--pf-heading-scale) * var(--pf-section-heading-scale, 1));
  font-weight: 700;
  line-height: 1.04;
  letter-spacing: -0.025em;
}

.pf-document h2 {
  font-size: calc(2.1rem * var(--pf-heading-scale) * var(--pf-section-heading-scale, 1));
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.018em;
}

.pf-document h3 {
  font-size: calc(1.3rem * var(--pf-heading-scale) * var(--pf-section-heading-scale, 1));
  font-weight: 600;
  line-height: 1.25;
}

/* Per-section body scale (§7.6): paragraphs and other inherited-size text
   inside the section follow --pf-section-body-scale; explicit-size elements
   (chips, buttons, stats) are unaffected. */
.pf-section {
  font-size: calc(1.0625rem * var(--pf-body-scale, 1) * var(--pf-section-body-scale, 1));
}

/* Per-section placement (§7.7): content width override + text alignment. */
.pf-section .pf-container {
  max-width: var(--pf-section-max-width, var(--pf-max-width));
}

.pf-section[data-pf-align="center"] {
  text-align: center;
}

.pf-section[data-pf-align="center"] .pf-heading {
  justify-content: center;
}

.pf-section[data-pf-align="right"] {
  text-align: right;
}

.pf-section[data-pf-align="right"] .pf-heading {
  flex-direction: row-reverse;
}

/* About image placement: DOM order is image-first, so left is the default. */
.pf-section[data-pf-image-position="right"] .pf-about__inner {
  flex-direction: row-reverse;
}

.pf-section[data-pf-image-position="top"] .pf-about__inner {
  flex-direction: column;
}

.pf-document p {
  color: var(--pf-color-fg);
}

/* Per-slot nudges (§7.8): relative offsets compose with motion transforms
   (which animate the transform property) instead of fighting them. */
.pf-document [data-pf-slot] {
  position: relative;
  left: var(--pf-slot-x, 0em);
  top: var(--pf-slot-y, 0em);
}

.pf-muted {
  color: var(--pf-color-muted);
}

.pf-lede {
  font-size: 1.2rem;
  color: var(--pf-color-muted);
  line-height: 1.6;
}

.pf-eyebrow {
  font-family: var(--pf-font-mono);
  font-size: 0.78rem;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--pf-color-accent);
}

.pf-section__heading {
  margin-block-end: calc(var(--pf-space-scale) * 2.5rem);
}

/* ---- primitives ---- */

.pf-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  position: relative;
  overflow: hidden;
  padding: calc(0.72rem * var(--pf-btn-scale, 1)) calc(1.35rem * var(--pf-btn-scale, 1));
  border-radius: calc(var(--pf-radius) * 0.9);
  font-weight: 550;
  font-size: calc(0.95rem * var(--pf-btn-scale, 1));
  text-decoration: none;
  border: 1px solid transparent;
  transition:
    transform 180ms var(--pf-ease),
    background-color 180ms var(--pf-ease),
    border-color 180ms var(--pf-ease),
    color 180ms var(--pf-ease),
    box-shadow 180ms var(--pf-ease);
}

.pf-btn:hover {
  transform: var(--pf-btn-hover-transform, translateY(-1px));
  box-shadow: var(--pf-btn-hover-shadow, none);
}

/* Fill-sweep hover: a shine pass across the button, enabled per theme via
   --pf-btn-hover-overlay (0 keeps the layer invisible). */
.pf-btn::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(
    105deg,
    transparent 35%,
    rgb(255 255 255 / 0.28) 50%,
    transparent 65%
  );
  transform: translateX(-130%);
  transition: transform 650ms var(--pf-ease);
  opacity: var(--pf-btn-hover-overlay, 0);
}

.pf-btn:hover::after {
  transform: translateX(130%);
}

.pf-btn--primary {
  background: var(--pf-btn-primary-bg, var(--pf-color-accent));
  color: var(--pf-btn-primary-fg, #fff);
  border-color: var(--pf-btn-primary-border, transparent);
}

.pf-btn--ghost {
  border-color: var(--pf-color-border);
  color: var(--pf-color-fg);
}

.pf-btn--ghost:hover {
  border-color: var(--pf-color-accent);
  color: var(--pf-color-accent);
}

.pf-chip {
  display: inline-flex;
  align-items: center;
  padding: 0.3rem 0.7rem;
  border-radius: 999px;
  border: 1px solid var(--pf-color-border);
  background: color-mix(in oklab, var(--pf-color-surface) 88%, transparent);
  font-family: var(--pf-font-mono);
  font-size: 0.75rem;
  color: var(--pf-color-muted);
}

.pf-link {
  color: var(--pf-color-accent);
  text-decoration: none;
  border-bottom: 1px solid color-mix(in oklab, var(--pf-color-accent) 35%, transparent);
  transition: border-color 160ms var(--pf-ease);
}

.pf-link:hover {
  border-bottom-color: var(--pf-color-accent);
}

.pf-document code {
  font-family: var(--pf-font-mono);
  font-size: 0.88em;
  padding: 0.12em 0.4em;
  border-radius: var(--pf-radius-sm);
  border: 1px solid var(--pf-color-border);
  background: var(--pf-color-surface);
}

/* ---- section headings ---- */

.pf-heading {
  display: flex;
  align-items: baseline;
  gap: 1rem;
  margin-block-end: calc(var(--pf-space-scale) * 2.75rem);
}

.pf-heading::after {
  content: "";
  flex: 1;
  height: 1px;
  background: var(--pf-color-border);
  transform: translateY(-0.35em);
}

/* ---- footer ---- */

.pf-footer {
  border-block-start: 1px solid var(--pf-color-border);
  padding-block: 2.5rem;
  font-size: 0.9rem;
}

.pf-footer__inner {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1.5rem;
  align-items: center;
  justify-content: space-between;
}

.pf-footer a {
  color: var(--pf-color-muted);
  text-decoration: none;
}

.pf-footer a:hover {
  color: var(--pf-color-accent);
}

/* ---- responsiveness ---- */

@media (max-width: 760px) {
  .pf-section {
    padding-block: calc(var(--pf-space-scale) * 4.5rem);
  }

  .pf-document h1 {
    font-size: calc(2.35rem * var(--pf-heading-scale) * var(--pf-section-heading-scale, 1));
  }

  .pf-document h2 {
    font-size: calc(1.7rem * var(--pf-heading-scale) * var(--pf-section-heading-scale, 1));
  }
}

/* ---- accessibility ---- */

@media (prefers-reduced-motion: reduce) {
  .pf-document *,
  .pf-document *::before,
  .pf-document *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
`;
