/**
 * Intro / preloader styles (plan §9).
 *
 * The overlay is `position:fixed` with `contain:strict` — zero layout impact,
 * real content renders underneath for crawlers and no-JS visitors. The
 * runtime toggles classes; it never deletes the node (React-safe in the
 * editor, harmless in exports).
 */
export const INTRO_CSS = /* css */ `
#pf-intro {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: grid;
  place-items: center;
  contain: strict;
  background: var(--pf-color-bg);
  overflow: hidden;
}

/* No JavaScript → no intro, ever (plan §9.3.3). */
html:not(.pf-js) #pf-intro {
  display: none !important;
}

@media (prefers-reduced-motion: reduce) {
  #pf-intro {
    display: none !important;
  }
}

#pf-intro.pf-intro--hidden {
  display: none !important;
}

#pf-intro .pf-intro__panel {
  position: absolute;
  inset: 0;
  background: var(--pf-color-bg);
}

/* FX presets (shader-reveal / particle-assemble): the WebGL/canvas layer
   sits under the content (§9.2). Mounted at runtime, removed after reveal. */
#pf-intro .pf-intro-fx-canvas {
  position: absolute;
  inset: 0;
  z-index: 0;
  display: block;
  pointer-events: none;
}

/* particle-assemble: the particles DRAW the initial — the DOM name steps
   aside so the letter doesn't render twice. */
#pf-intro[data-pf-intro-preset="particle-assemble"] .pf-intro__name {
  visibility: hidden;
}

#pf-intro .pf-intro__content {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  gap: 1rem;
  text-align: center;
}

#pf-intro .pf-intro__name {
  font-family: var(--pf-font-display);
  font-size: clamp(1.8rem, 5vw, 3.2rem);
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--pf-color-fg);
}

#pf-intro .pf-intro__hint {
  font-family: var(--pf-font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--pf-color-muted);
}

/* ---- counter curtain ---- */

#pf-intro[data-pf-intro-preset="counter-curtain"] .pf-intro__counter {
  font-family: var(--pf-font-mono);
  font-size: clamp(3rem, 10vw, 6rem);
  font-weight: 700;
  color: var(--pf-color-fg);
  font-variant-numeric: tabular-nums;
}

#pf-intro[data-pf-intro-preset="counter-curtain"] .pf-intro__panel--left {
  inset-block: 0;
  right: 50%;
  width: 50%;
}

#pf-intro[data-pf-intro-preset="counter-curtain"] .pf-intro__panel--right {
  inset-block: 0;
  left: 50%;
  width: 50%;
}

#pf-intro[data-pf-intro-preset="counter-curtain"].pf-intro--revealing .pf-intro__panel--left {
  transform: translateX(-100%);
}

#pf-intro[data-pf-intro-preset="counter-curtain"].pf-intro--revealing .pf-intro__panel--right {
  transform: translateX(100%);
}

#pf-intro[data-pf-intro-preset="counter-curtain"] .pf-intro__panel {
  transition: transform 700ms var(--pf-ease);
}

#pf-intro[data-pf-intro-preset="counter-curtain"].pf-intro--revealing .pf-intro__content {
  opacity: 0;
  transition: opacity 250ms ease;
}

/* ---- name mask ---- */

#pf-intro[data-pf-intro-preset="name-mask"] .pf-intro__name {
  clip-path: inset(0 100% 0 0);
  animation: pf-intro-mask 1100ms var(--pf-ease) 150ms forwards;
}

@keyframes pf-intro-mask {
  to {
    clip-path: inset(0 0 0 0);
  }
}

#pf-intro[data-pf-intro-preset="name-mask"].pf-intro--revealing {
  opacity: 0;
  transition: opacity 500ms ease;
}

/* ---- split shutter ---- */

#pf-intro[data-pf-intro-preset="split-shutter"] .pf-intro__panel--top {
  inset-inline: 0;
  height: 50%;
}

#pf-intro[data-pf-intro-preset="split-shutter"] .pf-intro__panel--bottom {
  inset-inline: 0;
  bottom: 0;
  height: 50%;
}

#pf-intro[data-pf-intro-preset="split-shutter"].pf-intro--revealing .pf-intro__panel--top {
  transform: translateY(-100%);
}

#pf-intro[data-pf-intro-preset="split-shutter"].pf-intro--revealing .pf-intro__panel--bottom {
  transform: translateY(100%);
}

#pf-intro[data-pf-intro-preset="split-shutter"] .pf-intro__panel {
  transition: transform 650ms var(--pf-ease);
}

#pf-intro[data-pf-intro-preset="split-shutter"].pf-intro--revealing .pf-intro__content {
  opacity: 0;
  transition: opacity 200ms ease;
}

/* ---- circle wipe ---- */

#pf-intro[data-pf-intro-preset="circle-wipe"] {
  clip-path: circle(141% at 50% 50%);
  transition: clip-path 700ms var(--pf-ease);
}

#pf-intro[data-pf-intro-preset="circle-wipe"].pf-intro--revealing {
  clip-path: circle(0% at 50% 50%);
}

/* ---- typewriter decode ---- */

#pf-intro[data-pf-intro-preset="typewriter-decode"] [data-pf-intro-char] {
  display: inline-block;
  min-width: 0.55em;
  color: var(--pf-color-muted);
  transition: color 120ms ease;
}

#pf-intro[data-pf-intro-preset="typewriter-decode"] [data-pf-intro-char].pf-intro-char--set {
  color: var(--pf-color-fg);
}

#pf-intro[data-pf-intro-preset="typewriter-decode"].pf-intro--revealing {
  opacity: 0;
  transform: scale(0.98);
  transition:
    opacity 450ms ease,
    transform 450ms var(--pf-ease);
}

/* ---- minimal fade / fallback for Phase-5 presets ---- */

#pf-intro[data-pf-intro-preset="minimal-fade"].pf-intro--revealing,
#pf-intro[data-pf-intro-preset="shader-reveal"].pf-intro--revealing,
#pf-intro[data-pf-intro-preset="particle-assemble"].pf-intro--revealing {
  opacity: 0;
  transition: opacity 300ms ease;
}

/* ---- gate ---- */

#pf-intro[data-pf-intro-preset="gate"] .pf-intro__enter {
  margin-block-start: 1.2rem;
  padding: 0.8rem 2.4rem;
  border: 1px solid var(--pf-color-border);
  border-radius: calc(var(--pf-radius) * 0.9);
  background: transparent;
  color: var(--pf-color-fg);
  font-family: var(--pf-font-body);
  font-size: 0.95rem;
  cursor: pointer;
  transition:
    border-color 180ms var(--pf-ease),
    color 180ms var(--pf-ease),
    transform 180ms var(--pf-ease);
}

#pf-intro[data-pf-intro-preset="gate"] .pf-intro__enter:hover {
  border-color: var(--pf-color-accent);
  color: var(--pf-color-accent);
  transform: translateY(-1px);
}
`;
