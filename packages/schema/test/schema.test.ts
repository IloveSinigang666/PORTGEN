import { describe, expect, it } from "vitest";
import {
  DOCUMENT_VERSION,
  HrefSchema,
  PALETTES,
  PortfolioDocument,
  SECTION_TYPES,
  UnsupportedDocumentVersionError,
  createEmptyDocument,
  createSection,
  migrateDocument,
  themeToCss,
  themeToCssVars,
} from "../src";

describe("createEmptyDocument", () => {
  it("produces a valid document with default sections", () => {
    const doc = createEmptyDocument({ name: "Ada", role: "Engineer" });

    expect(doc.version).toBe(DOCUMENT_VERSION);
    expect(doc.meta.name).toBe("Ada");
    expect(doc.meta.seo.title).toBe("Ada — Engineer");
    expect(doc.sections.map((section) => section.type)).toEqual([
      "hero",
      "about",
      "projects",
      "contact",
    ]);
    // schema defaults are applied
    expect(doc.intro.enabled).toBe(true);
    expect(doc.effects.quality).toBe("full");
    expect(doc.motion.intensity).toBe("subtle");
  });

  it("is round-trip stable: parse(parse(...)) produces identical output", () => {
    const doc = createEmptyDocument();
    expect(PortfolioDocument.parse(doc)).toEqual(doc);
  });

  it("falls back to the first palette for an unknown palette id", () => {
    const doc = createEmptyDocument({ palette: "does-not-exist" });
    expect(doc.theme.colors).toEqual(PALETTES[0]!.colors);
  });
});

describe("createSection", () => {
  it("creates valid sections for every type", () => {
    for (const type of SECTION_TYPES) {
      const section = createSection(type);
      expect(section.type).toBe(type);
      expect(section.id).toBeTruthy();
      expect(Array.isArray(section.motions)).toBe(true);
    }
  });
});

describe("migration", () => {
  it("repairs a legacy document with no version field", () => {
    const doc = createEmptyDocument();
    const { version: _version, ...legacy } = JSON.parse(JSON.stringify(doc)) as Record<
      string,
      unknown
    >;

    const migrated = migrateDocument(legacy);
    expect(migrated.version).toBe(1);
    expect(migrated.sections.length).toBe(doc.sections.length);
  });

  it("fills in fields added after the document was saved", () => {
    const doc = createEmptyDocument();
    const stripped = JSON.parse(JSON.stringify(doc)) as Record<string, unknown>;
    const { intro: _intro, ...partial } = stripped;
    partial.version = 1;

    expect(migrateDocument(partial).intro.preset).toBe("counter-curtain");
  });

  it("rejects documents from the future", () => {
    expect(() => migrateDocument({ version: 99 })).toThrow(UnsupportedDocumentVersionError);
  });

  it("rejects non-objects", () => {
    expect(() => migrateDocument("nope")).toThrow(TypeError);
    expect(() => migrateDocument([1, 2])).toThrow(TypeError);
  });
});

describe("validation", () => {
  it("rejects non-hex colours", () => {
    const doc = JSON.parse(JSON.stringify(createEmptyDocument())) as Record<string, unknown>;
    const theme = doc.theme as { colors: Record<string, string> };
    theme.colors.bg = "rgb(255, 0, 0)";

    expect(() => PortfolioDocument.parse(doc)).toThrow();
  });

  it("rejects javascript: links", () => {
    expect(() => HrefSchema.parse("javascript:alert(1)")).toThrow();
    expect(() => HrefSchema.parse("#projects")).not.toThrow();
    expect(() => HrefSchema.parse("https://example.com")).not.toThrow();
    expect(() => HrefSchema.parse("mailto:me@example.com")).not.toThrow();
  });

  it("enforces intro constraints", () => {
    const doc = JSON.parse(JSON.stringify(createEmptyDocument())) as Record<string, unknown>;
    const intro = doc.intro as Record<string, unknown>;
    intro.maxDuration = 500; // below minDuration (1500)

    expect(() => PortfolioDocument.parse(doc)).toThrow();
  });

  it("rejects sections beyond the soft cap", () => {
    const doc = JSON.parse(JSON.stringify(createEmptyDocument())) as Record<string, unknown>;
    doc.sections = Array.from({ length: 41 }, () => createSection("about"));

    expect(() => PortfolioDocument.parse(doc)).toThrow();
  });
});

describe("theme tokens", () => {
  it("emits every documented --pf-* token", () => {
    const doc = createEmptyDocument();
    const vars = themeToCssVars(doc.theme);

    expect(Object.keys(vars)).toEqual(
      expect.arrayContaining([
        "--pf-color-bg",
        "--pf-color-accent-2",
        "--pf-font-display",
        "--pf-radius",
        "--pf-space-scale",
        "--pf-max-width",
      ]),
    );
    expect(themeToCss(doc.theme)).toMatch(/^:root \{\n/);
  });
});
