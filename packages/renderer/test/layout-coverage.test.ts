import { describe, expect, it } from "vitest";
import { SECTION_LAYOUTS, SECTION_TYPES } from "@pf/schema";
import { COMPONENTS_CSS } from "../src/styles";

/**
 * Every layout id in the schema must have matching CSS. A missing block
 * renders an unstyled section silently — this test makes that impossible
 * (plan §7.2 / components.ts header).
 */
describe("layout CSS coverage", () => {
  for (const type of SECTION_TYPES) {
    it(`covers every "${type}" layout`, () => {
      for (const layout of SECTION_LAYOUTS[type]) {
        expect(COMPONENTS_CSS).toContain(`pf-${type}--${layout}`);
      }
    });
  }
});
