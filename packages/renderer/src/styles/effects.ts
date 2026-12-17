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


/* ---- expansion overlays (10.3b): spotlight, grain ---- */

.pf-fx-spotlight {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 40;
  background: radial-gradient(
    var(--pf-spot-size, 40vw) circle at var(--pf-spot-x, 50vw) var(--pf-spot-y, 40vh),
    color-mix(in oklab, var(--pf-color-accent) calc(var(--pf-spot-intensity, 0.16) * 100%), transparent),
    transparent 70%
  );
}

.pf-fx-grain {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 55;
  opacity: var(--pf-grain-opacity, 0.07);
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E");
  animation: pf-fx-grain-jitter 0.7s steps(6) infinite;
}

@keyframes pf-fx-grain-jitter {
  0% { background-position: 0 0; }
  20% { background-position: -30px 10px; }
  40% { background-position: 20px -25px; }
  60% { background-position: -15px -20px; }
  80% { background-position: 25px 15px; }
  100% { background-position: 0 0; }
}

@media (prefers-reduced-motion: reduce) {
  .pf-fx-grain {
    animation: none;
  }
}

/* ---- ambient backgrounds (plan §10.3b): aurora, orbs, grid, twinkle ----
   Page-wide overlays that sit BEHIND the content: fixed, z-index 0 (the
   section containers paint at z-index 1), pointer-events off. */

.pf-fx-aurora,
.pf-fx-orbs,
.pf-fx-grid,
.pf-fx-twinkle {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
}

.pf-fx-canvas-fixed {
  position: fixed;
}

.pf-fx-aurora::before,
.pf-fx-aurora::after {
  content: "";
  position: absolute;
  width: 60vmax;
  height: 60vmax;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.35;
  will-change: transform;
}

.pf-fx-aurora::before {
  left: -12vmax;
  top: -14vmax;
  background: radial-gradient(
    circle at 30% 30%,
    color-mix(in oklab, var(--pf-color-accent) 55%, transparent),
    transparent 70%
  );
  animation: pf-fx-aurora-a calc(26s * var(--pf-aurora-speed, 1)) ease-in-out infinite;
}

.pf-fx-aurora::after {
  right: -16vmax;
  bottom: -18vmax;
  background: radial-gradient(
    circle at 70% 70%,
    color-mix(in oklab, var(--pf-color-accent-2) 45%, transparent),
    transparent 70%
  );
  animation: pf-fx-aurora-b calc(32s * var(--pf-aurora-speed, 1)) ease-in-out infinite;
}

@keyframes pf-fx-aurora-a {
  0%, 100% { transform: translate(0, 0) scale(1); }
  50% { transform: translate(14vmax, 8vmax) scale(1.15); }
}

@keyframes pf-fx-aurora-b {
  0%, 100% { transform: translate(0, 0) scale(1.1); }
  50% { transform: translate(-12vmax, -10vmax) scale(0.95); }
}

.pf-fx-orb {
  position: absolute;
  bottom: -12vmin;
  border-radius: 50%;
  background: radial-gradient(
    circle at 35% 30%,
    color-mix(in oklab, var(--pf-color-accent) 30%, transparent),
    color-mix(in oklab, var(--pf-color-accent-2) 14%, transparent) 60%,
    transparent 75%
  );
  filter: blur(2px);
  opacity: 0;
  animation-name: pf-fx-orb-rise;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
  will-change: transform, opacity;
}

@keyframes pf-fx-orb-rise {
  0% { transform: translateY(0); opacity: 0; }
  8% { opacity: 0.5; }
  92% { opacity: 0.25; }
  100% { transform: translateY(-115vh); opacity: 0; }
}

.pf-fx-grid {
  background-image:
    linear-gradient(color-mix(in oklab, var(--pf-color-fg) 7%, transparent) 1px, transparent 1px),
    linear-gradient(90deg, color-mix(in oklab, var(--pf-color-fg) 7%, transparent) 1px, transparent 1px);
  background-size: 44px 44px;
  animation: pf-fx-grid-pan calc(24s * var(--pf-grid-speed, 1)) linear infinite;
  mask-image: radial-gradient(ellipse at center, black 30%, transparent 78%);
}

@keyframes pf-fx-grid-pan {
  0% { background-position: 0 0; }
  100% { background-position: 44px 132px; }
}

.pf-fx-twinkle-star {
  position: absolute;
  width: 2px;
  height: 2px;
  border-radius: 50%;
  background: var(--pf-color-fg);
  opacity: 0;
  animation-name: pf-fx-twinkle;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
}

@keyframes pf-fx-twinkle {
  0%, 100% { opacity: 0.1; transform: scale(0.8); }
  50% { opacity: 0.8; transform: scale(1.25); }
}

@media (prefers-reduced-motion: reduce) {
  .pf-fx-aurora::before,
  .pf-fx-aurora::after,
  .pf-fx-orb,
  .pf-fx-grid,
  .pf-fx-twinkle-star {
    animation: none;
  }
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
