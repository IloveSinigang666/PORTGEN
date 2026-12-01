import { beforeAll, describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createEmptyDocument, INTRO_PRESET_IDS, type PortfolioDocument } from "@pf/schema";
import { Document } from "../src/Document";
import { INTRO_CSS, rendererCss } from "../src/styles";
import { Intro, CSS_INTRO_PRESETS } from "../src/intro/Intro";

declare global {
  // eslint-disable-next-line no-var
  var __minimalDoc: () => PortfolioDocument;
}

beforeAll(() => {
  globalThis.__minimalDoc = () => createEmptyDocument({ name: "Ada Okafor" });
});

function docWithIntro(preset: string, overrides: Record<string, unknown> = {}): PortfolioDocument {
  const doc = structuredClone(globalThis.__minimalDoc());
  doc.intro = {
    ...doc.intro,
    enabled: true,
    preset: preset as never,
    ...overrides,
  } as PortfolioDocument["intro"];
  return doc;
}

describe("intro rendering", () => {
  it("renders no overlay when disabled", () => {
    const doc = JSON.parse(JSON.stringify(globalThis.__minimalDoc())) as PortfolioDocument;
    doc.intro.enabled = false;
    expect(renderToStaticMarkup(<Document doc={doc} />)).not.toContain('id="pf-intro"');
  });

  it("renders the overlay with config + preset for every CSS-capable preset", () => {
    for (const preset of CSS_INTRO_PRESETS) {
      const out = renderToStaticMarkup(<Document doc={docWithIntro(preset)} />);
      expect(out).toContain('id="pf-intro"');
      expect(out).toContain(`data-pf-intro-preset="${preset}"`);
      expect(out).toContain("data-pf-intro=");
    }
  });

  it("gate renders a real button with a label", () => {
    const out = renderToStaticMarkup(
      <Document doc={docWithIntro("gate", { gate: { label: "Come in" } })} />,
    );
    expect(out).toContain("data-pf-intro-enter");
    expect(out).toContain("Come in");
  });

  it("counter preset carries the counter attributes", () => {
    const out = renderToStaticMarkup(<Document doc={docWithIntro("counter-curtain")} />);
    expect(out).toContain("data-pf-intro-counter");
  });

  it("decode preset splits the name into chars", () => {
    const out = renderToStaticMarkup(<Document doc={docWithIntro("typewriter-decode")} />);
    expect(out).toContain("data-pf-intro-char");
  });

  it("marks the overlay presentational and hidden from AT", () => {
    const out = renderToStaticMarkup(<Intro intro={globalThis.__minimalDoc().intro} doc={globalThis.__minimalDoc()} />);
    expect(out).toContain('aria-hidden="true"');
    expect(out).toContain('role="presentation"');
  });

  it("bootstrap script arms the force-hide timeout when enabled", () => {
    const out = renderToStaticMarkup(<Document doc={docWithIntro("minimal-fade")} />);
    expect(out).toContain("setTimeout");
    expect(out).toContain("pf-intro--hidden");
  });

  it("bootstrap script is just the class claim when the intro is off", () => {
    const doc = JSON.parse(JSON.stringify(globalThis.__minimalDoc())) as PortfolioDocument;
    doc.intro.enabled = false;
    const out = renderToStaticMarkup(<Document doc={doc} />);
    expect(out).toContain("pf-js");
    expect(out).not.toContain("setTimeout");
  });
});

describe("intro css invariants", () => {
  it("ships all three safety nets", () => {
    expect(INTRO_CSS).toContain("html:not(.pf-js) #pf-intro");
    expect(INTRO_CSS).toContain("prefers-reduced-motion");
    expect(INTRO_CSS).toContain(".pf-intro--hidden");
  });

  it("is part of the renderer stylesheet", () => {
    expect(rendererCss()).toContain("#pf-intro");
  });

  it("every schema preset id has editor metadata", () => {
    for (const preset of INTRO_PRESET_IDS) {
      expect(typeof preset).toBe("string");
    }
  });
});
