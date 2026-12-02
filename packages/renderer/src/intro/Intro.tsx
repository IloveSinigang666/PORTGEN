import { FONTS, type Intro, type PortfolioDocument } from "@pf/schema";

/**
 * The intro overlay (plan §9).
 *
 * Rendered as the FIRST child of the document. The real content renders
 * underneath — crawlers and no-JS visitors always see the page. The runtime
 * (motion/intro.ts) owns the lifecycle; this component only emits markup and
 * configuration.
 *
 * Phase-5 presets (`shader-reveal`, `particle-assemble`) fall back to the
 * minimal fade until their effects land.
 */

export interface IntroProps {
  intro: Intro;
  doc: PortfolioDocument;
}

/** CSS-capable presets; anything else falls back to minimal-fade behaviour. */
export const CSS_INTRO_PRESETS: ReadonlySet<string> = new Set([
  "counter-curtain",
  "name-mask",
  "split-shutter",
  "circle-wipe",
  "typewriter-decode",
  "minimal-fade",
  "gate",
]);

export function Intro({ intro, doc }: IntroProps) {
  if (!intro.enabled) return null;

  // FX presets (shader-reveal / particle-assemble) keep their ORIGINAL id in
  // the runtime config — the intro runtime mounts their WebGL/canvas layer.
  // Content markup falls back to the minimal-fade stage.
  const renderPreset = CSS_INTRO_PRESETS.has(intro.preset) ? intro.preset : "minimal-fade";
  const config = JSON.stringify({ ...intro, preset: intro.preset });

  return (
    <div
      id="pf-intro"
      data-pf-intro={config}
      data-pf-intro-preset={intro.preset}
      role="presentation"
      aria-hidden="true"
    >
      <IntroContent intro={{ ...intro, preset: renderPreset }} doc={doc} />
    </div>
  );
}

function IntroContent({ intro, doc }: { intro: Intro & { preset: string }; doc: PortfolioDocument }) {
  const name = doc.meta.name || doc.meta.role || "Portfolio";

  switch (intro.preset) {
    case "counter-curtain":
      return (
        <>
          <div className="pf-intro__panel pf-intro__panel--left" aria-hidden="true" />
          <div className="pf-intro__panel pf-intro__panel--right" aria-hidden="true" />
          <div className="pf-intro__content">
            <span className="pf-intro__counter" data-pf-intro-counter="100" data-pf-intro-counter-start="0">
              0
            </span>
            <span className="pf-intro__hint">{name}</span>
          </div>
        </>
      );

    case "split-shutter":
      return (
        <>
          <div className="pf-intro__panel pf-intro__panel--top" aria-hidden="true" />
          <div className="pf-intro__panel pf-intro__panel--bottom" aria-hidden="true" />
          <div className="pf-intro__content">
            <span className="pf-intro__name">{name}</span>
          </div>
        </>
      );

    case "typewriter-decode":
      return (
        <div className="pf-intro__content">
          <span className="pf-intro__name" data-pf-intro-decode={name}>
            {name.split("").map((char, index) => (
              <span key={index} data-pf-intro-char={index}>
                {char}
              </span>
            ))}
          </span>
          <span className="pf-intro__hint">Loading</span>
        </div>
      );

    case "gate":
      return (
        <div className="pf-intro__content">
          <span className="pf-intro__name">{name}</span>
          {doc.meta.tagline ? <span className="pf-intro__hint">{doc.meta.tagline}</span> : null}
          <button type="button" className="pf-intro__enter" data-pf-intro-enter>
            {intro.gate?.label ?? "Enter"}
          </button>
        </div>
      );

    // name-mask, circle-wipe, minimal-fade (+ Phase-5 fallbacks)
    default:
      return (
        <div className="pf-intro__content">
          <span className="pf-intro__name">{name}</span>
          <span className="pf-intro__hint" style={{ fontFamily: FONTS[doc.theme.fonts.mono].stack }}>
            {intro.preset === "name-mask" ? "" : "Loading"}
          </span>
        </div>
      );
  }
}
