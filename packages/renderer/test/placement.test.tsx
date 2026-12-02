import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createEmptyDocument, PortfolioDocument, type PortfolioDocument as Doc } from "@pf/schema";
import { Document } from "../src/Document";
import { rendererCss } from "../src/styles";

type Placement = Partial<Pick<Doc["sections"][number], "align" | "imagePosition" | "width" | "density">>;
type TypeScale = Doc["sections"][number]["typeScale"];
type SlotOffsets = Doc["sections"][number]["slotOffsets"];

function docWithPlacement(placement: Placement): Doc {
  const doc = createEmptyDocument({ name: "Ada Okafor" });
  Object.assign(doc.sections[0]!, placement);
  return doc;
}

function docWithTypeScale(typeScale: TypeScale): Doc {
  const doc = createEmptyDocument({ name: "Ada Okafor" });
  doc.sections[0]!.typeScale = typeScale;
  return doc;
}

function docWithSlotOffset(slot: string, offset: { x?: number; y?: number }): Doc {
  const doc = createEmptyDocument({ name: "Ada Okafor" });
  doc.sections[0]!.slotOffsets = { [slot]: offset } as SlotOffsets;
  return doc;
}

describe("per-section text scaling (§7.6)", () => {
  it("schema clamps the multipliers (0.75–1.5)", () => {
    const ok = docWithTypeScale({ heading: 1.25, body: 0.9 });
    expect(PortfolioDocument.safeParse(ok).success).toBe(true);

    const tooBig = docWithTypeScale({ heading: 2 });
    expect(PortfolioDocument.safeParse(tooBig).success).toBe(false);

    const tooSmall = docWithTypeScale({ body: 0.5 });
    expect(PortfolioDocument.safeParse(tooSmall).success).toBe(false);
  });

  it("emits heading/body scale custom properties on the section root", () => {
    const out = renderToStaticMarkup(<Document doc={docWithTypeScale({ heading: 1.25, body: 0.9 })} />);
    expect(out).toContain("--pf-section-heading-scale:1.25");
    expect(out).toContain("--pf-section-body-scale:0.9");
  });

  it("documents without typeScale set no section style attributes", () => {
    const out = renderToStaticMarkup(<Document doc={createEmptyDocument({ name: "Ada Okafor" })} />);
    // attribute position (space-prefixed) — the stylesheet's selectors don't count
    expect(out).not.toContain(" data-pf-align=");
    expect(out).not.toContain(" data-pf-image-position=");
    expect(out).not.toContain("--pf-section-max-width:");
  });

  it("typography rules compose the section scale with the theme scale", () => {
    const css = rendererCss();
    expect(css).toContain("* var(--pf-section-heading-scale, 1)");
    expect(css).toContain("var(--pf-section-body-scale, 1)");
  });
});

describe("per-section placement (§7.7)", () => {
  it("schema accepts the optional placement fields", () => {
    const doc = docWithPlacement({ align: "center", imagePosition: "right", width: 960, density: "airy" });
    expect(PortfolioDocument.safeParse(doc).success).toBe(true);

    const bad = docWithPlacement({ width: 500 });
    expect(PortfolioDocument.safeParse(bad).success).toBe(false);
  });

  it("emits alignment attributes and placement custom properties", () => {
    const out = renderToStaticMarkup(
      <Document doc={docWithPlacement({ align: "center", width: 960, density: "airy" })} />,
    );
    expect(out).toContain('data-pf-align="center"');
    expect(out).toContain("--pf-section-max-width:960px");
    expect(out).toContain("--pf-space-scale:1.18");
  });

  it("sections without placement render without the attributes or vars", () => {
    const out = renderToStaticMarkup(<Document doc={createEmptyDocument({ name: "Ada Okafor" })} />);
    // attribute position (space-prefixed) — the stylesheet's selectors don't count
    expect(out).not.toContain(" data-pf-align=");
    expect(out).not.toContain(" data-pf-image-position=");
    expect(out).not.toContain("--pf-section-max-width:");
  });

  it("stylesheet consumes the placement hooks", () => {
    const css = rendererCss();
    expect(css).toContain("var(--pf-section-max-width, var(--pf-max-width))");
    expect(css).toContain('data-pf-align="center"');
    expect(css).toContain('data-pf-image-position="right"');
  });
});

describe("per-slot nudges (§7.8)", () => {
  it("schema clamps the offsets (±6 em)", () => {
    const ok = docWithSlotOffset("headline", { x: 1.5, y: -2 });
    expect(PortfolioDocument.safeParse(ok).success).toBe(true);

    const tooFar = docWithSlotOffset("headline", { x: 9 });
    expect(PortfolioDocument.safeParse(tooFar).success).toBe(false);
  });

  it("slots carry their identity and offset custom properties", () => {
    const out = renderToStaticMarkup(<Document doc={docWithSlotOffset("headline", { x: 0.5, y: -1 })} />);
    expect(out).toContain('data-pf-slot="headline"');
    expect(out).toContain("--pf-slot-x:0.5em");
    expect(out).toContain("--pf-slot-y:-1em");
  });

  it("slots without offsets carry identity but no offset vars", () => {
    const out = renderToStaticMarkup(<Document doc={createEmptyDocument({ name: "Ada Okafor" })} />);
    expect(out).toContain('data-pf-slot="headline"');
    expect(out).not.toContain("--pf-slot-x:");
  });

  it("the stylesheet positions slot elements relatively", () => {
    const css = rendererCss();
    expect(css).toContain("var(--pf-slot-x, 0em)");
    expect(css).toContain("var(--pf-slot-y, 0em)");
  });
});
