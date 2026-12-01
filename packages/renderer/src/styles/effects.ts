/**
 * Effect host styles (plan §10.5). Canvases are positioned overlays inside
 * section hosts (`.pf-section` is `position:relative`); pointer-events stay
 * off so the editor's click-to-select and the page's own links keep working.
 */
export const EFFECTS_CSS = /* css */ `
.pf-fx-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
}

.pf-section > .pf-container {
  position: relative;
  z-index: 1;
}

.pf-fx-trail {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 60;
}

.pf-fx-displacement {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  transition: opacity 220ms var(--pf-ease);
}

/* ---- fallbacks: every effect renders something in every branch ---- */

.pf-fx-gradient {
  background-image: linear-gradient(
    120deg,
    var(--pf-color-bg),
    color-mix(in oklab, var(--pf-color-accent) 16%, var(--pf-color-bg)),
    color-mix(in oklab, var(--pf-color-accent-2) 12%, var(--pf-color-bg)),
    var(--pf-color-bg)
  );
  background-size: 300% 300%;
  animation: pf-fx-gradient 18s ease-in-out infinite;
}

@keyframes pf-fx-gradient {
  0%,
  100% {
    background-position: 0% 40%;
  }
  50% {
    background-position: 100% 60%;
  }
}

.pf-fx-dots {
  background-image: radial-gradient(
    color-mix(in oklab, var(--pf-color-accent) 34%, transparent) 1px,
    transparent 1px
  );
  background-size: 26px 26px;
  opacity: 0.5;
}

.pf-fx-none {
  /* reserved for future fallback styling */
}

@media (prefers-reduced-motion: reduce) {
  .pf-fx-gradient {
    animation: none;
  }
}

/* ---- tilt cards ---- */

.pf-fx-tilt {
  transform-style: preserve-3d;
  transition: transform 120ms linear;
}

.pf-fx-tilt::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(
    320px circle at var(--pf-mx, 50%) var(--pf-my, 50%),
    color-mix(in oklab, var(--pf-color-accent) 18%, transparent),
    transparent 65%
  );
  opacity: 0;
  transition: opacity 200ms var(--pf-ease);
}

.pf-fx-tilt:hover::after {
  opacity: 1;
}

.pf-fx-displacement-fallback .pf-card__image {
  transition: transform 300ms var(--pf-ease), filter 300ms var(--pf-ease);
}

.pf-fx-displacement-fallback .pf-card:hover .pf-card__image {
  transform: scale(1.045);
  filter: saturate(1.15);
}
`;
