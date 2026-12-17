/**
 * Motion layer — full preset catalogue (plan §8.3).
 *
 * Model:
 *  - Entrances are transition-based: the hidden state comes from the
 *    attribute selector, `.pf-in` (added by the runtime) is the end state.
 *  - Text-split presets animate per-character/word spans emitted at BUILD
 *    time (`--pf-i` drives stagger) — no JS needed for the markup.
 *  - Runtime-driven presets (typewriter, scramble, numbers, theme) carry
 *    their parameters in `data-pf-*` attributes.
 *  - `.pf-in` is the single "go" signal the editor's Replay button re-triggers.
 *
 * Guarantees: with JavaScript off (`html:not(.pf-js)`) or with
 * `prefers-reduced-motion`, all content renders in its final state.
 */
export const MOTION_CSS = /* css */ `
/* ===================== safety nets ===================== */

html:not(.pf-js) [data-pf-motion],
html:not(.pf-js) [data-pf-motion] [data-pf-split-char],
html:not(.pf-js) [data-pf-motion] [data-pf-split-word] {
  opacity: 1 !important;
  transform: none !important;
  filter: none !important;
  clip-path: none !important;
  visibility: visible !important;
}
html:not(.pf-js) [data-pf-motion~="outline-fill"] {
  -webkit-text-fill-color: currentColor !important;
}

@media (prefers-reduced-motion: reduce) {
  [data-pf-motion],
  [data-pf-motion] [data-pf-split-char],
  [data-pf-motion] [data-pf-split-word] {
    opacity: 1 !important;
    transform: none !important;
    filter: none !important;
    animation: none !important;
    visibility: visible !important;
  }

  [data-pf-motion~="typewriter"] {
    width: auto !important;
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-pf-motion~="outline-fill"] {
    -webkit-text-fill-color: currentColor !important;
  }
  [data-pf-motion~="rainbow-cycle"] {
    color: currentColor !important;
    background: none !important;
    -webkit-text-fill-color: currentColor !important;
  }
}

/* ===================== entrance / block ===================== */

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

[data-pf-motion~="line-mask"] {
  clip-path: inset(0 0 100% 0);
  transform: translateY(0.35em);
  transition:
    clip-path var(--pf-duration, 800ms) var(--pf-ease),
    transform var(--pf-duration, 800ms) var(--pf-ease);
}

[data-pf-motion~="bounce-in"] {
  opacity: 0;
  transform: translateY(26px) scale(0.92);
  transition:
    opacity var(--pf-duration, 600ms) var(--pf-ease),
    transform 600ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

[data-pf-motion~="swing-in"] {
  opacity: 0;
  transform: rotate(7deg) translateY(-16px);
  transform-origin: top center;
  transition:
    opacity var(--pf-duration, 700ms) var(--pf-ease),
    transform var(--pf-duration, 700ms) var(--pf-ease);
}

[data-pf-motion~="tilt-in"] {
  opacity: 0;
  transform: perspective(700px) rotateX(16deg) translateY(18px);
  transform-origin: center bottom;
  transition:
    opacity var(--pf-duration, 700ms) var(--pf-ease),
    transform var(--pf-duration, 700ms) var(--pf-ease);
}

[data-pf-motion~="slide-rotate"] {
  opacity: 0;
  transform: translateX(-28px) rotate(-3deg);
  transition:
    opacity var(--pf-duration, 700ms) var(--pf-ease),
    transform var(--pf-duration, 700ms) var(--pf-ease);
}

[data-pf-motion].pf-in {
  opacity: 1;
  transform: none;
  filter: none;
  clip-path: inset(0 0 0 0);
}

/* ===================== split text (build-time spans) ===================== */

[data-pf-split-root] {
  display: inline-block;
}

[data-pf-split-char],
[data-pf-split-word] {
  display: inline-block;
  opacity: 0;
  transform: translateY(0.6em) rotate(2deg);
}

[data-pf-split-word] {
  white-space: pre-wrap;
}

/* Char-split words stay intact on narrow viewports (see motion/text.tsx). */
[data-pf-split-wordwrap] {
  white-space: nowrap;
}

[data-pf-motion~="blur-stagger"] [data-pf-split-char] {
  filter: blur(8px);
}

[data-pf-motion~="wave"] [data-pf-split-char] {
  animation: pf-wave 1.4s ease-in-out calc(var(--pf-i) * 90ms) infinite;
  opacity: 1;
  transform: none;
}

[data-pf-motion~="wave"].pf-in [data-pf-split-char] {
  animation-play-state: running;
}

@keyframes pf-wave {
  0%,
  100% {
    transform: translateY(0);
  }
  40% {
    transform: translateY(-0.22em);
  }
}

/* the parent receiving .pf-in cascades to its spans */
[data-pf-motion~="split-stagger"].pf-in [data-pf-split-char],
[data-pf-motion~="word-stagger"].pf-in [data-pf-split-word],
[data-pf-motion~="blur-stagger"].pf-in [data-pf-split-char],
[data-pf-motion~="scramble"].pf-in [data-pf-split-char] {
  opacity: 1;
  transform: none;
  filter: none;
  transition:
    opacity var(--pf-duration, 700ms) var(--pf-ease),
    transform var(--pf-duration, 700ms) var(--pf-ease),
    filter var(--pf-duration, 700ms) var(--pf-ease);
  transition-delay: calc(var(--pf-i, 0) * var(--pf-stagger, 24ms) + var(--pf-delay, 0ms));
}

[data-pf-motion~="scramble"] [data-pf-split-char] {
  font-family: inherit;
}

/* ===================== typewriter ===================== */

[data-pf-motion~="typewriter"] {
  --pf-caret-width: 2px;
}

[data-pf-motion~="typewriter"] [data-pf-split-char] {
  opacity: 1;
  transform: none;
  visibility: hidden;
  transition: none;
}

[data-pf-motion~="typewriter"].pf-in [data-pf-split-char].pf-typed {
  visibility: visible;
  transition: none;
}

[data-pf-motion~="typewriter"].pf-in::after {
  content: "";
  display: inline-block;
  width: 0.08em;
  height: 1em;
  margin-inline-start: 0.06em;
  background: currentcolor;
  vertical-align: -0.12em;
  animation: pf-caret 900ms steps(1) infinite;
}

@keyframes pf-caret {
  50% {
    opacity: 0;
  }
}

/* ===================== emphasis / loops ===================== */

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

[data-pf-motion~="shine-sweep"].pf-in {
  background: linear-gradient(
    110deg,
    currentcolor 40%,
    var(--pf-color-accent) 50%,
    currentcolor 60%
  );
  background-size: 250% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  animation: pf-shine 1.6s var(--pf-ease) 1 both;
}

@keyframes pf-shine {
  from {
    background-position: 120% 0;
  }
  to {
    background-position: -120% 0;
  }
}

[data-pf-motion~="underline-draw"] {
  background-image: linear-gradient(currentcolor, currentcolor);
  background-repeat: no-repeat;
  background-size: 0% 2px;
  background-position: 0 100%;
  padding-block-end: 3px;
  transition: background-size var(--pf-duration, 700ms) var(--pf-ease);
}

[data-pf-motion~="underline-draw"].pf-in {
  background-size: 100% 2px;
}

[data-pf-motion~="glow-pulse"].pf-in {
  animation: pf-glow 2.4s ease-in-out infinite;
}

@keyframes pf-glow {
  0%,
  100% {
    text-shadow: 0 0 0 transparent;
  }
  50% {
    text-shadow:
      0 0 18px color-mix(in oklab, var(--pf-color-accent) 65%, transparent),
      0 0 42px color-mix(in oklab, var(--pf-color-accent-2) 35%, transparent);
  }
}

[data-pf-motion~="hue-cycle"].pf-in {
  animation: pf-hue 8s linear infinite;
}

@keyframes pf-hue {
  from {
    filter: hue-rotate(0deg);
  }
  to {
    filter: hue-rotate(360deg);
  }
}

[data-pf-motion~="glitch-rgb"].pf-in {
  position: relative;
  animation: pf-glitch 2.8s steps(1) infinite;
}

[data-pf-motion~="glitch-rgb"].pf-in::before,
[data-pf-motion~="glitch-rgb"].pf-in::after {
  content: attr(data-pf-text);
  position: absolute;
  inset: 0;
  pointer-events: none;
}

[data-pf-motion~="glitch-rgb"].pf-in::before {
  color: var(--pf-color-accent);
  animation: pf-glitch-a 2.8s steps(1) infinite;
}

[data-pf-motion~="glitch-rgb"].pf-in::after {
  color: var(--pf-color-accent-2);
  animation: pf-glitch-b 2.8s steps(1) infinite;
}

@keyframes pf-glitch-a {
  0%,
  92%,
  100% {
    transform: none;
    opacity: 0;
  }
  93%,
  96% {
    transform: translate(-2px, 1px);
    opacity: 0.8;
  }
}

@keyframes pf-glitch-b {
  0%,
  92%,
  100% {
    transform: none;
    opacity: 0;
  }
  94%,
  97% {
    transform: translate(2px, -1px);
    opacity: 0.8;
  }
}

@keyframes pf-glitch {
  0%,
  92%,
  100% {
    transform: none;
  }
  95% {
    transform: translateX(1px);
  }
}

/* ===================== marquee ===================== */

[data-pf-motion~="marquee"] {
  overflow: hidden;
  white-space: nowrap;
}

[data-pf-motion~="marquee"] .pf-marquee__track {
  display: inline-block;
  padding-inline-end: 2em;
  /* loops are wall-clock, not tied to the transition duration scale */
  animation: pf-marquee 18s linear infinite;
}

@keyframes pf-marquee {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}

/* ===================== numbers ===================== */

[data-pf-count] {
  font-variant-numeric: tabular-nums;
}

[data-pf-motion~="progress-ring"] .pf-ring__value {
  transition: stroke-dashoffset var(--pf-duration, 1400ms) var(--pf-ease);
}

.pf-ring {
  position: relative;
  display: inline-grid;
  place-items: center;
  width: 84px;
  aspect-ratio: 1;
}

.pf-ring svg {
  position: absolute;
  inset: 0;
  transform: rotate(-90deg);
}

.pf-ring circle {
  fill: none;
  stroke-width: 3.5;
}

.pf-ring__track {
  stroke: var(--pf-color-border);
}

.pf-ring__value {
  stroke: var(--pf-color-accent);
  stroke-linecap: round;
}

.pf-ring__num {
  font-family: var(--pf-font-display);
  font-weight: 700;
  font-size: 0.95rem;
}

[data-pf-motion~="bar-fill"] {
  transform-origin: left center;
  transform: scaleX(0);
  transition: transform var(--pf-duration, 1200ms) var(--pf-ease);
}

[data-pf-motion~="bar-fill"].pf-in {
  transform: scaleX(1);
}

[data-pf-motion~="stats-stagger"] > * {
  opacity: 0;
  transform: translateY(14px);
  transition:
    opacity var(--pf-duration, 700ms) var(--pf-ease),
    transform var(--pf-duration, 700ms) var(--pf-ease);
}

[data-pf-motion~="stats-stagger"].pf-in > * {
  opacity: 1;
  transform: none;
}

[data-pf-motion~="stats-stagger"].pf-in > *:nth-child(1) { transition-delay: calc(var(--pf-delay, 0ms) + 0ms); }
[data-pf-motion~="stats-stagger"].pf-in > *:nth-child(2) { transition-delay: calc(var(--pf-delay, 0ms) + 120ms); }
[data-pf-motion~="stats-stagger"].pf-in > *:nth-child(3) { transition-delay: calc(var(--pf-delay, 0ms) + 240ms); }
[data-pf-motion~="stats-stagger"].pf-in > *:nth-child(4) { transition-delay: calc(var(--pf-delay, 0ms) + 360ms); }
[data-pf-motion~="stats-stagger"].pf-in > *:nth-child(5) { transition-delay: calc(var(--pf-delay, 0ms) + 480ms); }
[data-pf-motion~="stats-stagger"].pf-in > *:nth-child(6) { transition-delay: calc(var(--pf-delay, 0ms) + 600ms); }

/* ===================== odometer / scramble digits ===================== */

.pf-odometer {
  display: inline-flex;
  overflow: hidden;
  height: 1em;
  line-height: 1;
  vertical-align: -0.08em;
}

.pf-odometer__reel {
  display: inline-block;
  transition: transform var(--pf-duration, 1400ms) var(--pf-ease);
}

.pf-odometer__reel span {
  display: block;
  height: 1em;
}

/* ===================== theme ===================== */

[data-pf-motion~="theme-gradient-bg"].pf-in {
  background-image: linear-gradient(
    120deg,
    var(--pf-color-bg),
    color-mix(in oklab, var(--pf-color-accent) 18%, var(--pf-color-bg)),
    color-mix(in oklab, var(--pf-color-accent-2) 14%, var(--pf-color-bg)),
    var(--pf-color-bg)
  );
  background-size: 300% 300%;
  animation: pf-theme-gradient 16s ease-in-out infinite;
}

@keyframes pf-theme-gradient {
  0%,
  100% {
    background-position: 0% 40%;
  }
  50% {
    background-position: 100% 60%;
  }
}

/* tokens are @property-registered, so this transition actually interpolates */
.pf-document,
.pf-document .pf-section {
  transition:
    --pf-color-bg 800ms var(--pf-ease),
    --pf-color-fg 800ms var(--pf-ease),
    --pf-color-muted 800ms var(--pf-ease),
    --pf-color-surface 800ms var(--pf-ease),
    --pf-color-border 800ms var(--pf-ease),
    --pf-color-accent 800ms var(--pf-ease),
    --pf-color-accent-2 800ms var(--pf-ease);
}

[data-pf-motion~="theme-wipe"] {
  --pf-wipe-x: 50%;
  --pf-wipe-y: 50%;
}

::view-transition-old(pf-theme),
::view-transition-new(pf-theme) {
  animation: none;
  mix-blend-mode: normal;
}

::view-transition-new(pf-theme) {
  animation: pf-theme-wipe 450ms var(--pf-ease) forwards;
}

@keyframes pf-theme-wipe {
  from {
    clip-path: circle(0% at var(--pf-wipe-x, 50%) var(--pf-wipe-y, 50%));
  }
  to {
    clip-path: circle(140% at var(--pf-wipe-x, 50%) var(--pf-wipe-y, 50%));
  }
}

@media (prefers-reduced-motion: reduce) {
  [data-pf-motion~="gradient-shimmer"].pf-in,
  [data-pf-motion~="shine-sweep"].pf-in {
    animation: none;
    background: none;
    color: inherit;
  }

  [data-pf-motion~="marquee"] .pf-marquee__track {
    animation: none;
  }
}

/* ===================== expansion presets (8.3b) ===================== */

/* entrances â€” hidden states; the universal .pf-in block is the end state */

[data-pf-motion~="rotate-in"] {
  opacity: 0;
  transform: rotate(6deg) scale(0.96) translateY(10px);
  transition:
    opacity var(--pf-duration, 700ms) var(--pf-ease),
    transform var(--pf-duration, 700ms) var(--pf-ease);
}

[data-pf-motion~="flip-in"] {
  opacity: 0;
  transform: perspective(600px) rotateX(55deg) translateY(12px);
  transform-origin: center bottom;
  transition:
    opacity var(--pf-duration, 700ms) var(--pf-ease),
    transform var(--pf-duration, 700ms) var(--pf-ease);
}

[data-pf-motion~="elastic-pop"] {
  opacity: 0;
  transform: scale(0.6);
  transition:
    opacity var(--pf-duration, 700ms) var(--pf-ease),
    transform var(--pf-duration, 700ms) cubic-bezier(0.34, 1.56, 0.64, 1);
}

[data-pf-motion~="diagonal-slide"] {
  opacity: 0;
  transform: translate(-1.4em, -1.4em);
  transition:
    opacity var(--pf-duration, 700ms) var(--pf-ease),
    transform var(--pf-duration, 700ms) var(--pf-ease);
}

[data-pf-motion~="mask-wipe"] {
  clip-path: inset(0 0 0 100%);
  transition: clip-path var(--pf-duration, 800ms) var(--pf-ease);
}

/* text expansion presets */

[data-pf-motion~="outline-fill"] {
  -webkit-text-fill-color: transparent;
  -webkit-text-stroke: 1.5px var(--pf-color-fg);
  transition: -webkit-text-fill-color var(--pf-duration, 700ms) var(--pf-ease);
}

[data-pf-motion~="outline-fill"].pf-in {
  -webkit-text-fill-color: currentColor;
}

[data-pf-motion~="rainbow-cycle"] {
  background: linear-gradient(90deg, #ff5f6d, #ffc371, #47e5bc, #38bdf8, #a78bfa, #ff5f6d);
  background-size: 300% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

[data-pf-motion~="rainbow-cycle"].pf-in {
  animation: pf-rainbow 6s linear infinite;
}

@keyframes pf-rainbow {
  to { background-position: 300% 0; }
}

[data-pf-motion~="neon-flicker"] {
  color: var(--pf-color-accent);
}

[data-pf-motion~="neon-flicker"].pf-in {
  animation: pf-neon 2.4s ease-in-out infinite;
}

@keyframes pf-neon {
  0%, 100% { text-shadow: 0 0 0.08em currentColor, 0 0 0.35em currentColor; }
  45% { text-shadow: none; opacity: 0.85; }
  50% { text-shadow: 0 0 0.08em currentColor, 0 0 0.35em currentColor; }
  55% { text-shadow: none; opacity: 0.7; }
  60% { text-shadow: 0 0 0.08em currentColor, 0 0 0.35em currentColor; }
}

[data-pf-motion~="shadow-stretch"] {
  opacity: 0;
  letter-spacing: 0.04em;
  text-shadow: 0.45em 0.45em 0 color-mix(in oklab, var(--pf-color-accent) 70%, transparent);
  transition:
    opacity var(--pf-duration, 700ms) var(--pf-ease),
    text-shadow var(--pf-duration, 700ms) var(--pf-ease),
    letter-spacing var(--pf-duration, 700ms) var(--pf-ease);
}

[data-pf-motion~="shadow-stretch"].pf-in {
  opacity: 1;
  letter-spacing: normal;
  text-shadow: 0.12em 0.12em 0 color-mix(in oklab, var(--pf-color-accent) 70%, transparent);
}

/* word cascade: words drop from above, per-word stagger */
[data-pf-motion~="word-cascade"] [data-pf-split-word] {
  transform: translateY(-0.7em);
  opacity: 0;
}

[data-pf-motion~="word-cascade"].pf-in [data-pf-split-word] {
  opacity: 1;
  transform: none;
  transition:
    opacity var(--pf-duration, 700ms) var(--pf-ease),
    transform var(--pf-duration, 700ms) var(--pf-ease);
  transition-delay: calc(var(--pf-i, 0) * var(--pf-stagger, 60ms) + var(--pf-delay, 0ms));
}

/* letter drop: chars fall in with a spring */
[data-pf-motion~="letter-drop"] [data-pf-split-char] {
  transform: translateY(-0.9em) scale(0.9);
  opacity: 0;
}

[data-pf-motion~="letter-drop"].pf-in [data-pf-split-char] {
  opacity: 1;
  transform: none;
  transition:
    opacity var(--pf-duration, 700ms) var(--pf-ease),
    transform var(--pf-duration, 700ms) cubic-bezier(0.34, 1.56, 0.64, 1);
  transition-delay: calc(var(--pf-i, 0) * var(--pf-stagger, 40ms) + var(--pf-delay, 0ms));
}

/* emphasis expansion presets */

[data-pf-motion~="wiggle"].pf-in {
  transform-origin: center;
  animation: pf-wiggle 1.6s ease-in-out infinite;
}

@keyframes pf-wiggle {
  0%, 100% { transform: rotate(-2.5deg); }
  50% { transform: rotate(2.5deg); }
}

[data-pf-motion~="pulse-ring"] {
  position: relative;
}

[data-pf-motion~="pulse-ring"].pf-in::after {
  content: "";
  position: absolute;
  inset: -0.4em;
  border: 2px solid var(--pf-color-accent);
  border-radius: inherit;
  pointer-events: none;
  animation: pf-pulse-ring 1.8s ease-out infinite;
}

@keyframes pf-pulse-ring {
  0% { opacity: 0.8; transform: scale(0.92); }
  100% { opacity: 0; transform: scale(1.25); }
}

[data-pf-motion~="glow-border"].pf-in {
  border-radius: var(--pf-radius, 12px);
  animation: pf-glow-border 2.2s ease-in-out infinite;
}

@keyframes pf-glow-border {
  0%, 100% { box-shadow: 0 0 0 0 transparent; }
  50% { box-shadow: 0 0 1.2em 0 color-mix(in oklab, var(--pf-color-accent) 60%, transparent); }
}

[data-pf-motion~="glow-sweep"] {
  position: relative;
  overflow: hidden;
}

[data-pf-motion~="glow-sweep"].pf-in::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(
    105deg,
    transparent 38%,
    color-mix(in oklab, var(--pf-color-accent) 45%, transparent) 50%,
    transparent 62%
  );
  animation: pf-glow-sweep 2.6s var(--pf-ease) infinite;
}

@keyframes pf-glow-sweep {
  0%, 55% { transform: translateX(-130%); }
  85%, 100% { transform: translateX(130%); }
}

[data-pf-motion~="border-pulse"].pf-in {
  border-radius: var(--pf-radius, 12px);
  animation: pf-border-pulse 2s ease-out infinite;
}

@keyframes pf-border-pulse {
  0% { box-shadow: 0 0 0 0 color-mix(in oklab, var(--pf-color-accent) 55%, transparent); }
  100% { box-shadow: 0 0 0 0.9em transparent; }
}

[data-pf-motion~="float"].pf-in {
  animation: pf-float 4.2s ease-in-out infinite;
}

@keyframes pf-float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}

/* Attention getter: shakes a few times on activation, then settles. */
[data-pf-motion~="shake"].pf-in {
  animation: pf-shake 0.6s ease-in-out 3;
}

@keyframes pf-shake {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-3px) rotate(-0.6deg); }
  40% { transform: translateX(3px) rotate(0.6deg); }
  60% { transform: translateX(-2px); }
  80% { transform: translateX(2px); }
}
`;
