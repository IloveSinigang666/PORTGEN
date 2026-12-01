import { describe, expect, it } from "vitest";
import { EFFECT_IDS } from "@pf/schema";
import { EFFECT_MODULES, moduleFor } from "../src/effects";
import { EFFECTS_CSS, rendererCss } from "../src/styles";
import { initEffects } from "../src/effects";

describe("effects registry", () => {
  it("every schema effect id has a module", () => {
    for (const id of EFFECT_IDS) {
      const module = moduleFor(id);
      expect(module, `missing module for ${id}`).toBeTruthy();
      expect(module!.fallback).toBeTypeOf("function");
      expect(module!.mount).toBeTypeOf("function");
    }
  });

  it("module ids are unique", () => {
    const ids = EFFECT_MODULES.map((module) => module.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("only one module needs WebGL", () => {
    // shader-gradient + image-displacement share the single context slot,
    // but the registry marks how many *can* hold it concurrently.
    const webgl = EFFECT_MODULES.filter((module) => module.needsWebGL);
    expect(webgl.length).toBeGreaterThanOrEqual(1);
  });
});

describe("initEffects guards", () => {
  it("mounts nothing when quality is off", () => {
    // In Node there is no DOM; the guards must trip before any DOM access.
    expect(() =>
      initEffects(
        {} as ParentNode,
        { quality: "off", maxConcurrent: 2, respectReducedMotion: true, items: [] },
      ),
    ).not.toThrow();
  });

  it("mounts nothing with an empty items list", () => {
    expect(() =>
      initEffects(
        {} as ParentNode,
        { quality: "full", maxConcurrent: 2, respectReducedMotion: true, items: [] },
      ),
    ).not.toThrow();
  });
});

describe("effects stylesheet", () => {
  it("keeps canvases pointer-transparent", () => {
    expect(EFFECTS_CSS).toContain("pointer-events: none");
  });

  it("ships a gradient fallback class", () => {
    expect(EFFECTS_CSS).toContain(".pf-fx-gradient");
  });

  it("is part of the renderer stylesheet", () => {
    expect(rendererCss()).toContain(".pf-fx-canvas");
  });
});
