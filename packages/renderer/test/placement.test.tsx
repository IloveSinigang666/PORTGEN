import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createEmptyDocument, PortfolioDocument, type PortfolioDocument as Doc } from "@pf/schema";
import { Document } from "../src/Document";
import { rendererCss } from "../src/styles";

type Placement = Partial<Pick<Doc["sections"][number], "align" | "imagePosition" | "width" | "density">>;

function docWithPlacement(placement: Placement): Doc {
  const doc = createEmptyDocument({ name: "Ada Okafor" });
  Object.assign(doc.sections[0]!, placement);
  return doc;
}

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
