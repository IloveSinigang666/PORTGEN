import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import {
  createEmptyDocument,
  type HeroSection,
  type PortfolioDocument,
} from "@pf/schema";
import { Document } from "../src/Document";
import { rendererCss } from "../src/styles";
import { initMotion } from "../src/motion/runtime";

function docWithHeroMotion(): PortfolioDocument {
  const doc = createEmptyDocument({ name: "Ada Okafor" });
  const hero = doc.sections[0] as HeroSection;
  hero.motions.push({
    preset: "fade-up",
    target: "headline",
    trigger: "load",
    delay: 120,
    duration: 800,
    repeat: "none",
  });
  return doc;
}

describe("<Document>", () => {
  const html = renderToStaticMarkup(<Document doc={docWithHeroMotion()} />);

  it("renders section content", () => {
    expect(html).toContain("Your name, and what you build.");
    expect(html).toContain("Selected work");
    expect(html).toContain("Ada Okafor · Designer &amp; Developer"); // footer
  });

  it("emits motion attributes for configured slots", () => {
    expect(html).toContain('data-pf-motion="fade-up"');
    expect(html).toContain('data-pf-trigger="load"');
    expect(html).toContain('data-pf-delay="120"');
    expect(html).toContain("--pf-delay:120ms");
  });

  it("emits exactly one stylesheet block and the pf-js bootstrap", () => {
    expect(html.match(/data-pf-styles/g)).toHaveLength(1);
    expect(html).toContain("pf-js");
    expect(html).toContain("--pf-color-accent:"); // generated token block
  });

  it("inlines the Google Fonts link when the theme uses web fonts", () => {
    expect(html).toContain("fonts.googleapis.com");
  });

  it("omits the fonts link for system-only themes", () => {
    const doc = createEmptyDocument();
    doc.theme.fonts = { display: "system", body: "system", mono: "system" };
    expect(renderToStaticMarkup(<Document doc={doc} />)).not.toContain("fonts.googleapis.com");
  });

  it("hides invisible sections", () => {
    const doc = docWithHeroMotion();
    doc.sections[2]!.visible = false;
    const out = renderToStaticMarkup(<Document doc={doc} />);
    expect(out).not.toContain("Selected work");
  });
});

describe("renderer stylesheet invariants", () => {
  it("ships the no-JS escape hatch", () => {
    expect(rendererCss()).toContain("html:not(.pf-js) [data-pf-motion]");
  });

  it("ships the reduced-motion escape hatch", () => {
    expect(rendererCss()).toContain("@media (prefers-reduced-motion: reduce)");
  });

  it("registers animatable colour tokens with @property", () => {
    expect(rendererCss()).toContain('@property --pf-color-accent');
    expect(rendererCss()).toContain('syntax: "<color>"');
  });
});

describe("motion runtime", () => {
  it("is importable in Node without touching the DOM", () => {
    // The module guards on `typeof window`; importing must not throw.
    expect(typeof initMotion).toBe("function");
  });
});
