import { describe, expect, it } from "vitest";
import { fileURLToPath } from "node:url";
import { createEmptyDocument, type PortfolioDocument } from "@pf/schema";
import { Document } from "@pf/renderer";
import { exportHtml } from "../src/html";
import { exportReact, pathExists } from "../src/react";
import { BUDGETS, collectWarnings, formatKb, gzipSize } from "../src/size";
import { renderToStaticMarkup } from "react-dom/server";

async function buildDoc(mutate?: (doc: PortfolioDocument) => void): Promise<PortfolioDocument> {
  const doc = createEmptyDocument({ name: "Ada Okafor" });
  mutate?.(doc);
  return doc;
}

describe("HTML export", () => {
  it("produces a complete standalone document", async () => {
    const doc = await buildDoc();
    const { html } = await exportHtml(doc, <Document doc={doc} mode="export" />);

    expect(html.startsWith("<!doctype html>")).toBe(true);
    expect(html).toContain("Your name, and what you build.");
    expect(html).toContain("Ada Okafor"); // footer
    expect(html).toContain("--pf-color-accent:"); // theme tokens
    expect(html).toContain("fonts.googleapis.com");
    expect(html).not.toContain('src="/'); // no local asset references
    expect(html).not.toContain("data-pf-styles"); // renderer copy stripped…
    // …two remain by design: the shell stylesheet + the <noscript> intro hide
    expect(html.match(/<style>/g)?.length).toBe(2);
  });

  it("inlines the bundled runtime", async () => {
    const doc = await buildDoc();
    const { html } = await exportHtml(doc, <Document doc={doc} mode="export" />);
    // minified IIFE from esbuild, not raw TS
    expect(html).toContain("__pf");
    expect(html).not.toContain("import ");
  });

  it("escapes metadata", async () => {
    const doc = await buildDoc((draft) => {
      draft.meta.seo.title = 'Ada <script>alert(1)</script>';
    });
    const { html } = await exportHtml(doc, <Document doc={doc} mode="export" />);
    expect(html).not.toContain("<script>alert(1)</script>");
    expect(html).toContain("Ada &lt;script&gt;");
  });

  it("keeps a no-effects export under budget", async () => {
    const doc = await buildDoc((draft) => {
      draft.effects.items = [];
    });
    const { report } = await exportHtml(doc, <Document doc={doc} mode="export" />);
    expect(report.totalBytes).toBeLessThan(BUDGETS.plainKb * 1024);
    expect(report.withinBudget).toBe(true);
  });

  it("contains no undefined/NaN leakage", async () => {
    const doc = await buildDoc();
    const { html } = await exportHtml(doc, <Document doc={doc} mode="export" />);
    // Only the markup is checked — the inlined runtime legitimately contains
    // library strings like React's "[object Object]" error message.
    const markup = html.split("<script>")[0]!;
    expect(markup).not.toMatch(/>undefined</);
    expect(markup).not.toMatch(/>NaN</);
    expect(markup).not.toContain("[object Object]");
  });
});

describe("React export", () => {
  it("zips a runnable project", async () => {
    const doc = await buildDoc();
    const { zip, fileCount } = await exportReact(doc, <Document doc={doc} mode="export" />);

    expect(fileCount).toBeGreaterThan(10);
    // zip magic
    expect(zip.subarray(0, 2).toString("latin1")).toBe("PK");

    const JSZip = (await import("jszip")).default;
    const contents = await JSZip.loadAsync(zip);
    const names = Object.keys(contents.files);

    expect(names).toContain("portfolio/package.json");
    expect(names).toContain("portfolio/vite.config.ts");
    expect(names).toContain("portfolio/index.html");
    expect(names).toContain("portfolio/portfolio.json");
    expect(names).toContain("portfolio/src/main.tsx");
    expect(names).toContain("portfolio/src/App.tsx");
    expect(names).toContain("portfolio/src/renderer/index.ts");
    expect(names).toContain("portfolio/src/schema/index.ts");
    expect(names).toContain("portfolio/src/renderer/sections/Hero.tsx");
    expect(names).toContain("portfolio/README.md");

    // workspace import rewritten
    const hero = await contents.file("portfolio/src/renderer/sections/Hero.tsx")!.async("string");
    expect(hero).not.toContain("@pf/schema");
    expect(hero).toContain("../../schema");

    const app = await contents.file("portfolio/src/App.tsx")!.async("string");
    expect(app).toContain("migrateDocument");
  });
});

describe("warnings", () => {
  it("warns when heavy effects exceed the concurrency cap", () => {
    const doc = createEmptyDocument();
    const heroId = doc.sections[0]!.id;
    doc.effects.items = [
      { id: heroId, effect: "shader-gradient-mesh", target: "section", options: {} },
      { id: doc.sections[1]!.id, effect: "particle-constellation", target: "section", options: {} },
      { id: doc.sections[2]!.id, effect: "particle-constellation", target: "section", options: {} },
    ];
    const warnings = collectWarnings(doc);
    expect(warnings.some((warning) => warning.message.includes("3 heavy effects"))).toBe(true);
  });

  it("warns about non-CORS images with displacement", () => {
    const doc = createEmptyDocument();
    const projects = doc.sections[2]!;
    if (projects.type === "projects") {
      projects.content.items = [
        { title: "X", description: "", tags: [], links: [], featured: false, image: "https://example.com/x.jpg" },
      ];
    }
    doc.effects.items = [
      { id: projects.id, effect: "image-displacement", target: "images", options: {} },
    ];
    const warnings = collectWarnings(doc);
    expect(warnings.some((warning) => warning.message.includes("CORS"))).toBe(true);
  });

  it("stays quiet for a well-configured document", () => {
    expect(collectWarnings(createEmptyDocument())).toHaveLength(0);
  });
});

describe("size helpers", () => {
  it("gzipSize + formatKb behave", () => {
    const bytes = gzipSize("a".repeat(10_000));
    expect(bytes).toBeGreaterThan(20);
    expect(bytes).toBeLessThan(100);
    expect(formatKb(2048)).toBe("2.0 KB");
  });

  it("pathExists utility works", async () => {
    expect(await pathExists(fileURLToPath(new URL(".", import.meta.url)))).toBe(true);
    expect(await pathExists("./definitely-not-here-xyz")).toBe(false);
  });

  it("export markup matches the live renderer output", async () => {
    const doc = await buildDoc();
    const direct = renderToStaticMarkup(<Document doc={doc} mode="export" />);
    const { html } = await exportHtml(doc, <Document doc={doc} mode="export" />);
    // same content (the shell strips only the duplicate <style>/<link> tags)
    for (const marker of ["Your name, and what you build.", "pf-intro", "data-pf-section-id"]) {
      expect(html).toContain(marker);
      expect(direct).toContain(marker);
    }
  });
});
