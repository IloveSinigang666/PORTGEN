import { describe, expect, it } from "vitest";
import { PortfolioDocument, SECTION_TYPES } from "@pf/schema";
import { TEMPLATES, minimalTemplate } from "../src";

describe("templates", () => {
  it("every template parses against the document schema", () => {
    for (const template of TEMPLATES) {
      const doc = template.create();
      // parse() again on the clone — proves create() returns valid data.
      expect(PortfolioDocument.parse(doc)).toBeTruthy();
    }
  });

  it("create() returns an isolated copy each time", () => {
    const a = TEMPLATES[0]!.create();
    const b = TEMPLATES[0]!.create();
    a.meta.name = "Mutated";
    expect(b.meta.name).not.toBe("Mutated");
  });

  it("minimal: light theme, no intro, effects off, realistic sections", () => {
    expect(minimalTemplate.theme.mode).toBe("light");
    expect(minimalTemplate.intro.enabled).toBe(false);
    expect(minimalTemplate.effects.quality).toBe("off");

    const types = minimalTemplate.sections.map((section) => section.type);
    for (const type of types) {
      expect(SECTION_TYPES).toContain(type);
    }
    expect(types).toEqual(["hero", "about", "projects", "experience", "contact"]);
  });

  it("minimal: hero uses only valid motion slots", () => {
    const hero = minimalTemplate.sections[0]!;
    for (const ref of hero.motions) {
      expect(["headline", "subhead", "cta", "avatar", "background"]).toContain(ref.target);
    }
  });
});
