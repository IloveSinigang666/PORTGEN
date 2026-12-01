import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import {
  createEmptyDocument,
  MOTION_PRESET_IDS,
  type AboutSection,
  type HeroSection,
  type PortfolioDocument,
} from "@pf/schema";
import { MOTION_PRESETS, registryIds } from "../src/motion/registry";
import { AnimatedText } from "../src/motion/text";
import { formatStat } from "../src/motion/numbers";
import { MOTION_CSS } from "../src/styles";
import { Document } from "../src/Document";

/** Presets whose behaviour lives entirely in the runtime, not in CSS. */
const NO_CSS_PRESETS: ReadonlySet<string> = new Set([
  "count-up",
  "count-down",
  "odometer",
  "digit-scramble",
  "theme-scroll-morph",
]);

describe("motion registry invariants", () => {
  it("covers the schema's preset ids exactly", () => {
    expect([...registryIds()].sort()).toEqual([...MOTION_PRESET_IDS].sort());
  });

  it("has unique labels", () => {
    const labels = MOTION_PRESETS.map((preset) => preset.label);
    expect(new Set(labels).size).toBe(labels.length);
  });

  it("every preset has CSS (except runtime-only ones)", () => {
    for (const preset of MOTION_PRESETS) {
      if (NO_CSS_PRESETS.has(preset.id)) continue;
      expect(MOTION_CSS).toContain(`[data-pf-motion~="${preset.id}"]`);
    }
  });

  it("ships the no-JS and reduced-motion escape hatches", () => {
    expect(MOTION_CSS).toContain("html:not(.pf-js)");
    expect(MOTION_CSS).toContain("prefers-reduced-motion");
    // typewriter hides chars via visibility — the escapes must undo that too
    expect(MOTION_CSS).toContain("visibility: visible !important");
  });
});

describe("AnimatedText (build-time splitting)", () => {
  const doc = createEmptyDocument();

  function heroWith(preset: string): { doc: PortfolioDocument; hero: HeroSection } {
    const copy = structuredClone(doc);
    const hero = copy.sections[0] as HeroSection;
    hero.motions = [
      { preset: preset as never, target: "headline", trigger: "load", delay: 0, duration: 800, repeat: "none" },
    ];
    return { doc: copy, hero };
  }

  it("plain presets render text without spans", () => {
    const hero = doc.sections[0] as HeroSection;
    const out = renderToStaticMarkup(
      <AnimatedText text="Hello" section={hero} slot="subhead" doc={doc} />,
    );
    expect(out).toBe("Hello");
  });

  it("split-stagger emits aria-labelled char spans", () => {
    const { doc: splitDoc, hero } = heroWith("split-stagger");
    const out = renderToStaticMarkup(
      <AnimatedText text="Hi ya" section={hero} slot="headline" doc={splitDoc} />,
    );
    expect(out).toContain('aria-label="Hi ya"');
    expect(out).toContain('data-pf-split-char="char"');
    expect(out).not.toContain('data-pf-split-word="word"');
    expect(out).toContain("aria-hidden");
    // every visible char is present
    expect(out).toContain(">H</span>");
  });

  it("word-stagger emits word spans", () => {
    const { doc: splitDoc, hero } = heroWith("word-stagger");
    const out = renderToStaticMarkup(
      <AnimatedText text="Two words" section={hero} slot="headline" doc={splitDoc} />,
    );
    expect(out).toContain('data-pf-split-word="word"');
    expect(out).not.toContain('data-pf-split-char="char"');
  });

  it("marquee duplicates its content for a seamless loop", () => {
    const { doc: splitDoc, hero } = heroWith("marquee");
    const out = renderToStaticMarkup(
      <AnimatedText text="Scrolling" section={hero} slot="headline" doc={splitDoc} />,
    );
    expect(out).toContain("pf-marquee__track");
    expect(out.match(/Scrolling/g)).toHaveLength(2);
  });

  it("glitch exposes its text for pseudo-element copies", () => {
    const { doc: splitDoc, hero } = heroWith("glitch-rgb");
    const out = renderToStaticMarkup(
      <AnimatedText text="Glitch" section={hero} slot="headline" doc={splitDoc} />,
    );
    expect(out).toContain('data-pf-text="Glitch"');
  });
});

describe("numbers", () => {
  const doc = createEmptyDocument();

  function aboutWithStats(preset: string): PortfolioDocument {
    const copy = structuredClone(doc);
    const about = copy.sections[1] as AboutSection;
    about.content.stats = [
      { label: "Projects", value: 40, prefix: "", suffix: "+", decimals: 0 },
      { label: "Rating", value: 4.5, prefix: "$", suffix: "k", decimals: 1 },
    ];
    about.motions = [
      { preset: preset as never, target: "stat", trigger: "scroll", delay: 0, duration: 1400, repeat: "none" },
    ];
    return copy;
  }

  it("formatStat groups digits and applies prefix/suffix", () => {
    expect(formatStat({ label: "x", value: 1200, prefix: "", suffix: "+", decimals: 0 })).toBe("1,200+");
    expect(formatStat({ label: "x", value: 4.5, prefix: "$", suffix: "k", decimals: 1 })).toBe("$4.5k");
    expect(formatStat({ label: "x", value: 98.6, prefix: "", suffix: "%", decimals: 1 })).toBe("98.6%");
  });

  it("renders the final value in static markup (SEO / no-JS)", () => {
    const out = renderToStaticMarkup(<Document doc={aboutWithStats("count-up")} mode="export" />);
    expect(out).toContain('data-pf-count="40"');
    expect(out).toContain("40+");
    expect(out).toContain("$4.5k");
  });

  it("count-down marks direction", () => {
    const out = renderToStaticMarkup(<Document doc={aboutWithStats("count-down")} mode="export" />);
    expect(out).toContain('data-pf-direction="down"');
  });

  it("progress-ring emits an SVG with the final offset", () => {
    const out = renderToStaticMarkup(<Document doc={aboutWithStats("progress-ring")} mode="export" />);
    expect(out).toContain("pf-ring__value");
    expect(out).toContain("stroke-dashoffset");
  });

  it("stats-stagger animates the container, values stay static", () => {
    const out = renderToStaticMarkup(<Document doc={aboutWithStats("stats-stagger")} mode="export" />);
    expect(out).toContain('data-pf-motion="stats-stagger"');
    expect(out).not.toContain('data-pf-count="40"');
    expect(out).toContain("40+");
  });
});
