import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createEmptyDocument, PortfolioDocument, type PortfolioDocument as Doc } from "@pf/schema";
import { Document } from "../src/Document";
import { rendererCss } from "../src/styles";

type TypeScale = Doc["sections"][number]["typeScale"];

function docWithScale(typeScale: TypeScale): Doc {
  const doc = createEmptyDocument({ name: "Ada Okafor" });
  doc.sections[0]!.typeScale = typeScale;
  return doc;
}

describe("per-section text scaling (§7.6)", () => {
  it("schema clamps the multipliers (0.75–1.5)", () => {
    const ok = docWithScale({ heading: 1.25, body: 0.9 });
    expect(PortfolioDocument.safeParse(ok).success).toBe(true);

    const tooBig = docWithScale({ heading: 2 });
    expect(PortfolioDocument.safeParse(tooBig).success).toBe(false);

    const tooSmall = docWithScale({ body: 0.5 });
    expect(PortfolioDocument.safeParse(tooSmall).success).toBe(false);
  });

  it("emits heading/body scale custom properties on the section root", () => {
    const out = renderToStaticMarkup(<Document doc={docWithScale({ heading: 1.25, body: 0.9 })} />);
    expect(out).toContain("--pf-section-heading-scale:1.25");
    expect(out).toContain("--pf-section-body-scale:0.9");
  });

  it("documents without typeScale set no section style attributes", () => {
    const out = renderToStaticMarkup(<Document doc={createEmptyDocument({ name: "Ada Okafor" })} />);
    expect(out).not.toContain('style="--pf-section');
  });

  it("typography rules compose the section scale with the theme scale", () => {
    const css = rendererCss();
    expect(css).toContain("* var(--pf-section-heading-scale, 1)");
    expect(css).toContain("var(--pf-section-body-scale, 1)");
  });
});
