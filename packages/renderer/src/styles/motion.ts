/**
 * Motion layer — Phase 1 subset (entrance presets + one loop).
 * The full ~30-preset registry lands in Phase 3.
 *
 * Entrances are transition-based, not keyframe-based: the hidden state comes
 * from the attribute selector, `.pf-in` (added by the runtime) is the end
 * state. This survives interruption and needs no JS to *render*.
 *
 * No-JS guarantee: `documentElement.pf-js` is added by an inline script. When
 * JavaScript never runs, everything below is inert and all content is visible.
 */
export const MOTION_CSS = /* css */ `
html:not(.pf-js) [data-pf-motion] {
  opacity: 1 !important;
  transform: none !important;
  filter: none !important;
  clip-path: none !important;
}

@media (prefers-reduced-motion: reduce) {
  [data-pf-motion] {
    opacity: 1 !important;
    transform: none !important;
    filter: none !important;
  }
}

[data-pf-motion] {
  transition-delay: var(--pf-delay, 0ms);
}

[data-pf-motion~="fade-in"] {
  opacity: 0;
  transition: opacity var(--pf-duration, 700ms) var(--pf-ease);
}

[data-pf-motion~="fade-up"] {
  opacity: 0;
  transform: translateY(18px);
  transition:
    opacity var(--pf-duration, 700ms) var(--pf-ease),
    transform var(--pf-duration, 700ms) var(--pf-ease);
}

[data-pf-motion~="fade-down"] {
  opacity: 0;
  transform: translateY(-18px);
  transition:
    opacity var(--pf-duration, 700ms) var(--pf-ease),
    transform var(--pf-duration, 700ms) var(--pf-ease);
}

[data-pf-motion~="fade-left"] {
  opacity: 0;
  transform: translateX(18px);
  transition:
    opacity var(--pf-duration, 700ms) var(--pf-ease),
    transform var(--pf-duration, 700ms) var(--pf-ease);
}

[data-pf-motion~="fade-right"] {
  opacity: 0;
  transform: translateX(-18px);
  transition:
    opacity var(--pf-duration, 700ms) var(--pf-ease),
    transform var(--pf-duration, 700ms) var(--pf-ease);
}

[data-pf-motion~="blur-in"] {
  opacity: 0;
  filter: blur(14px);
  transition:
    opacity var(--pf-duration, 700ms) var(--pf-ease),
    filter var(--pf-duration, 700ms) var(--pf-ease);
}

[data-pf-motion~="scale-in"] {
  opacity: 0;
  transform: scale(0.94);
  transition:
    opacity var(--pf-duration, 700ms) var(--pf-ease),
    transform var(--pf-duration, 700ms) var(--pf-ease);
}

[data-pf-motion~="clip-wipe"] {
  clip-path: inset(0 100% 0 0);
  transition: clip-path var(--pf-duration, 800ms) var(--pf-ease);
}

[data-pf-motion].pf-in {
  opacity: 1;
  transform: none;
  filter: none;
  clip-path: inset(0 0 0 0);
}

/* --- loops --- */

[data-pf-motion~="gradient-shimmer"].pf-in {
  background: linear-gradient(
    100deg,
    var(--pf-color-fg) 20%,
    var(--pf-color-accent) 42%,
    var(--pf-color-accent-2) 52%,
    var(--pf-color-fg) 72%
  );
  background-size: 220% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  animation: pf-shimmer 4.5s linear infinite;
}

@keyframes pf-shimmer {
  from {
    background-position: 120% 0;
  }
  to {
    background-position: -120% 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  [data-pf-motion~="gradient-shimmer"].pf-in {
    animation: none;
    background: none;
    color: inherit;
  }
}
`;
