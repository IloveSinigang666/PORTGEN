/**
 * Section internals. Every layout variant referenced by SECTION_LAYOUTS in
 * @pf/schema must exist here — a layout id without CSS silently renders
 * unstyled (guard: test/layout-coverage.test.ts).
 */
export const COMPONENTS_CSS = /* css */ `
/* ================= HERO ================= */

.pf-hero {
  position: relative;
  overflow: clip;
  isolation: isolate;
}

.pf-hero__inner {
  display: grid;
  gap: calc(var(--pf-space-scale) * 3rem);
  align-items: center;
  padding-block: calc(var(--pf-space-scale) * 6rem);
}

.pf-hero--split-left .pf-hero__inner {
  grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
}

.pf-hero--split-right .pf-hero__inner {
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
}

.pf-hero--split-right .pf-hero__text {
  order: 2;
}

.pf-hero--asymmetric .pf-hero__inner {
  grid-template-columns: minmax(0, 8fr) minmax(0, 4fr);
  align-items: end;
}

.pf-hero--centered .pf-hero__inner {
  grid-template-columns: 1fr;
  justify-items: center;
  text-align: center;
  padding-block: calc(var(--pf-space-scale) * 8rem);
}

.pf-hero--centered .pf-hero__ctas {
  justify-content: center;
}

.pf-hero--full-bleed {
  min-height: 86vh;
  display: flex;
  align-items: flex-end;
}

.pf-hero--full-bleed .pf-hero__inner {
  padding-block: calc(var(--pf-space-scale) * 7rem) calc(var(--pf-space-scale) * 5rem);
  grid-template-columns: 1fr;
}

.pf-hero__eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin-block-end: 1.4rem;
}

.pf-hero__eyebrow::before {
  content: "";
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: var(--pf-color-accent);
  box-shadow: 0 0 0 4px color-mix(in oklab, var(--pf-color-accent) 22%, transparent);
}

.pf-hero h1 {
  max-width: 14ch;
}

.pf-hero--centered h1 {
  max-width: 18ch;
}

.pf-hero__subhead {
  margin-block-start: 1.4rem;
  max-width: 52ch;
  font-size: 1.2rem;
  color: var(--pf-color-muted);
}

.pf-hero__ctas {
  display: flex;
  flex-wrap: wrap;
  gap: 0.8rem;
  margin-block-start: 2.2rem;
}

.pf-hero__avatar {
  width: 100%;
  max-width: 380px;
  aspect-ratio: 1;
  border-radius: var(--pf-radius-lg);
  object-fit: cover;
  border: 1px solid var(--pf-color-border);
  justify-self: center;
  box-shadow: 0 24px 60px -32px rgb(0 0 0 / 0.55);
}

.pf-hero__avatar--initials {
  display: grid;
  place-items: center;
  font-family: var(--pf-font-display);
  font-size: clamp(3rem, 8vw, 5.5rem);
  font-weight: 700;
  color: var(--pf-color-accent);
  background:
    radial-gradient(120% 120% at 20% 10%,
      color-mix(in oklab, var(--pf-color-accent) 30%, var(--pf-color-surface)),
      var(--pf-color-surface) 70%);
}

/* background variants */

.pf-hero__bg {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
}

.pf-hero__bg--gradient {
  background:
    radial-gradient(52rem 30rem at 85% -8%,
      color-mix(in oklab, var(--pf-color-accent) 26%, transparent), transparent 65%),
    radial-gradient(40rem 26rem at 8% 108%,
      color-mix(in oklab, var(--pf-color-accent-2) 18%, transparent), transparent 62%);
}

.pf-hero__bg--grid {
  background-image:
    linear-gradient(var(--pf-color-border) 1px, transparent 1px),
    linear-gradient(90deg, var(--pf-color-border) 1px, transparent 1px);
  background-size: 56px 56px;
  mask-image: radial-gradient(70% 60% at 50% 30%, #000 20%, transparent 75%);
  opacity: 0.45;
}

.pf-hero__bg--noise {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E");
  opacity: 0.07;
}

@media (max-width: 860px) {
  .pf-hero--split-left .pf-hero__inner,
  .pf-hero--split-right .pf-hero__inner,
  .pf-hero--asymmetric .pf-hero__inner {
    grid-template-columns: 1fr;
  }

  .pf-hero--split-right .pf-hero__text {
    order: 0;
  }

  .pf-hero--split-left .pf-hero__avatar,
  .pf-hero--split-right .pf-hero__avatar,
  .pf-hero--asymmetric .pf-hero__avatar {
    max-width: 300px;
  }

  .pf-hero__inner {
    padding-block: calc(var(--pf-space-scale) * 4rem);
  }
}

/* ================= ABOUT ================= */

.pf-about__inner {
  display: grid;
  gap: calc(var(--pf-space-scale) * 3rem);
  align-items: start;
}

.pf-about--split .pf-about__inner {
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
}

.pf-about--two-col .pf-about__inner {
  grid-template-columns: 1fr;
}

.pf-about--stacked .pf-about__inner {
  grid-template-columns: 1fr;
}

.pf-about--stacked .pf-about__image {
  aspect-ratio: 16 / 10;
}

.pf-about__image {
  width: 100%;
  border-radius: var(--pf-radius-lg);
  border: 1px solid var(--pf-color-border);
  object-fit: cover;
  aspect-ratio: 4 / 5;
}

.pf-about__body > * + * {
  margin-block-start: 1.1em;
}

.pf-about__body ul,
.pf-about__body ol {
  padding-inline-start: 1.3em;
  color: var(--pf-color-muted);
}

.pf-highlights {
  list-style: none;
  padding: 0;
  margin-block-start: 1.6rem;
  display: grid;
  gap: 0.65rem;
}

.pf-about--two-col .pf-highlights {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.pf-highlights li {
  display: flex;
  align-items: baseline;
  gap: 0.65rem;
  color: var(--pf-color-fg);
}

.pf-highlights li::before {
  content: "";
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: var(--pf-color-accent-2);
  transform: translateY(-2px);
}

/* ---- stats (about section, count-up etc.) ---- */

.pf-stats {
  display: flex;
  flex-wrap: wrap;
  gap: calc(var(--pf-space-scale) * 2.5rem);
  margin-block-start: 2.2rem;
  padding-block-start: 1.8rem;
  border-block-start: 1px solid var(--pf-color-border);
}

.pf-stat {
  display: grid;
  gap: 0.25rem;
}

.pf-stat__value {
  font-family: var(--pf-font-display);
  font-size: 2rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.1;
  color: var(--pf-color-accent);
}

.pf-stat__label {
  font-size: 0.82rem;
  color: var(--pf-color-muted);
}

@media (max-width: 860px) {
  .pf-about--split .pf-about__inner {
    grid-template-columns: 1fr;
  }

  .pf-about--two-col .pf-highlights {
    grid-template-columns: 1fr;
  }

  .pf-about__image {
    aspect-ratio: 16 / 10;
  }
}

/* ================= PROJECTS ================= */

.pf-projects__grid {
  display: grid;
  gap: var(--pf-gap);
}

.pf-projects--grid-3 .pf-projects__grid {
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
}

.pf-projects--grid-2 .pf-projects__grid {
  grid-template-columns: repeat(auto-fill, minmax(330px, 1fr));
}

.pf-projects--bento .pf-projects__grid {
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
}

.pf-projects--bento .pf-card--featured {
  grid-column: span 2;
}

.pf-projects--masonry .pf-projects__grid {
  display: block;
  columns: 3;
  column-gap: var(--pf-gap);
}

.pf-projects--masonry .pf-card {
  break-inside: avoid;
  margin-block-end: var(--pf-gap);
}

.pf-projects--list .pf-projects__grid {
  gap: 0;
}

.pf-projects--list .pf-card {
  border: 0;
  border-block-start: 1px solid var(--pf-color-border);
  border-radius: 0;
  background: transparent;
}

.pf-projects--list .pf-card:last-child {
  border-block-end: 1px solid var(--pf-color-border);
}

.pf-projects--list .pf-card__image {
  display: none;
}

@media (max-width: 900px) {
  .pf-projects--masonry .pf-projects__grid {
    columns: 2;
  }

  .pf-projects--bento .pf-card--featured {
    grid-column: span 1;
  }
}

@media (max-width: 620px) {
  .pf-projects--masonry .pf-projects__grid {
    columns: 1;
  }
}

.pf-card {
  display: flex;
  flex-direction: column;
  background: var(--pf-color-surface);
  border: 1px solid var(--pf-color-border);
  border-radius: var(--pf-radius);
  overflow: hidden;
  transition:
    transform 220ms var(--pf-ease),
    border-color 220ms var(--pf-ease),
    box-shadow 220ms var(--pf-ease);
}

.pf-card:hover {
  transform: translateY(-3px);
  border-color: color-mix(in oklab, var(--pf-color-accent) 45%, var(--pf-color-border));
  box-shadow: 0 24px 48px -28px rgb(0 0 0 / 0.6);
}

.pf-card__image {
  width: 100%;
  aspect-ratio: 16 / 10;
  object-fit: cover;
  border-block-end: 1px solid var(--pf-color-border);
}

.pf-card__body {
  padding: 1.35rem;
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
  flex: 1;
}

.pf-card__description {
  color: var(--pf-color-muted);
  font-size: 0.95rem;
  flex: 1;
}

.pf-card__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.pf-card__links {
  display: flex;
  gap: 1.1rem;
  font-size: 0.9rem;
}

.pf-card__links a {
  color: var(--pf-color-accent);
  text-decoration: none;
  font-weight: 550;
}

.pf-card__links a:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.pf-card__fallback {
  aspect-ratio: 16 / 10;
  border-block-end: 1px solid var(--pf-color-border);
  background:
    radial-gradient(90% 120% at 15% 0%,
      color-mix(in oklab, var(--pf-color-accent) 38%, var(--pf-color-surface)),
      color-mix(in oklab, var(--pf-color-accent-2) 22%, var(--pf-color-surface)) 75%);
}

/* ================= SKILLS ================= */

.pf-skills__groups {
  display: grid;
  gap: calc(var(--pf-space-scale) * 2.5rem);
}

.pf-skills--chips .pf-skills__groups {
  grid-template-columns: 1fr;
}

.pf-skills--grid .pf-skills__groups {
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
}

.pf-skills--bars .pf-skills__groups {
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
}

.pf-skills--bars .pf-skills__chips {
  display: grid;
  gap: 0.9rem;
}

.pf-skills--bars .pf-skills__chips li {
  list-style: none;
}

.pf-skills__group h3 {
  margin-block-end: 0.9rem;
  font-size: 1rem;
  color: var(--pf-color-muted);
  font-family: var(--pf-font-mono);
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.pf-skills__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.pf-skills__bar {
  --pf-bar-fill: 60%;
  height: 7px;
  border-radius: 999px;
  background: var(--pf-color-border);
  overflow: hidden;
  margin-block-start: 0.45rem;
}

.pf-skills__bar-fill {
  height: 100%;
  width: var(--pf-bar-fill);
  border-radius: inherit;
  background: linear-gradient(90deg, var(--pf-color-accent), var(--pf-color-accent-2));
}

/* ================= EXPERIENCE ================= */

.pf-experience--timeline .pf-experience__list {
  list-style: none;
  padding: 0;
  margin: 0;
  position: relative;
}

.pf-experience--timeline .pf-experience__list::before {
  content: "";
  position: absolute;
  inset-block: 0.4rem;
  inset-inline-start: 5px;
  width: 2px;
  background: var(--pf-color-border);
}

.pf-experience__item {
  position: relative;
  padding-inline-start: 2.2rem;
  padding-block-end: 2.4rem;
}

.pf-experience--compact .pf-experience__list {
  display: grid;
  gap: 1.4rem;
}

.pf-experience--compact .pf-experience__item {
  padding-inline-start: 0;
  padding-block-end: 0;
  padding-block-start: 1.4rem;
  border-block-start: 1px solid var(--pf-color-border);
}

.pf-experience--timeline .pf-experience__item::before {
  content: "";
  position: absolute;
  inset-inline-start: 0;
  inset-block-start: 0.45rem;
  width: 12px;
  height: 12px;
  border-radius: 999px;
  background: var(--pf-color-bg);
  border: 2px solid var(--pf-color-accent);
}

.pf-experience__head {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem 1rem;
  align-items: baseline;
}

.pf-experience__org {
  color: var(--pf-color-accent);
  font-weight: 550;
}

.pf-experience__when {
  font-family: var(--pf-font-mono);
  font-size: 0.8rem;
  color: var(--pf-color-muted);
  margin-inline-start: auto;
}

.pf-experience__summary {
  margin-block-start: 0.5rem;
  color: var(--pf-color-muted);
}

.pf-experience__bullets {
  margin-block-start: 0.7rem;
  padding-inline-start: 1.2em;
  color: var(--pf-color-muted);
}

.pf-experience__bullets li::marker {
  color: var(--pf-color-accent);
}

/* ================= CONTACT ================= */

.pf-contact__inner {
  display: grid;
  gap: calc(var(--pf-space-scale) * 2.5rem);
}

.pf-contact--split .pf-contact__inner {
  grid-template-columns: minmax(0, 6fr) minmax(0, 6fr);
  align-items: center;
}

.pf-contact--centered .pf-contact__inner {
  text-align: center;
  justify-items: center;
}

.pf-contact--centered .pf-contact__actions {
  justify-content: center;
}

.pf-contact__blurb {
  max-width: 52ch;
  color: var(--pf-color-muted);
  font-size: 1.15rem;
}

.pf-contact__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.8rem;
}

.pf-contact__socials {
  display: flex;
  flex-wrap: wrap;
  gap: 1.4rem;
  font-size: 0.95rem;
}

.pf-contact__socials a {
  color: var(--pf-color-muted);
  text-decoration: none;
  border-bottom: 1px solid transparent;
}

.pf-contact__socials a:hover {
  color: var(--pf-color-accent);
  border-bottom-color: var(--pf-color-accent);
}

@media (max-width: 860px) {
  .pf-contact--split .pf-contact__inner {
    grid-template-columns: 1fr;
  }
}

/* ---- poster (Section 7.9): free-form canvas sections ---- */

.pf-poster--canvas {
  padding-block: calc(var(--pf-space-scale) * 2.5rem);
}

.pf-poster__canvas {
  position: relative;
  container-type: inline-size;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border-radius: var(--pf-radius-lg);
  border: 1px solid var(--pf-color-border);
}

.pf-poster__canvas[data-pf-aspect="21/9"] { aspect-ratio: 21 / 9; }
.pf-poster__canvas[data-pf-aspect="4/3"] { aspect-ratio: 4 / 3; }
.pf-poster__canvas[data-pf-aspect="1/1"] { aspect-ratio: 1 / 1; }
.pf-poster__canvas[data-pf-aspect="full"] { aspect-ratio: auto; height: min(80vh, 56vw); }

.pf-poster--bg-surface { background: var(--pf-color-surface); }
.pf-poster--bg-accent { background: var(--pf-color-accent); }
.pf-poster--bg-gradient {
  background: linear-gradient(135deg,
    color-mix(in oklab, var(--pf-color-accent) 85%, var(--pf-color-surface)),
    var(--pf-color-accent-2));
}

.pf-poster__el {
  position: absolute;
  overflow: hidden;
  white-space: pre-wrap;
}

.pf-poster__el--text { line-height: 1.15; }

.pf-poster__el--image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.pf-poster__el--button {
  display: grid;
  place-items: center;
  background: var(--pf-color-accent);
  color: var(--pf-color-bg);
}

.pf-poster__el--button a {
  color: inherit;
  text-decoration: none;
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
}

.pf-poster-el__handle {
  display: none;
  position: absolute;
  right: -6px;
  bottom: -6px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #22d3ee;
  border: 2px solid var(--pf-color-bg);
  cursor: nwse-resize;
  z-index: 30;
}
`;
