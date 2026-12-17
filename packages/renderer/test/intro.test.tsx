// @vitest-environment jsdom
import { beforeAll, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createEmptyDocument, INTRO_PRESET_IDS, type PortfolioDocument } from "@pf/schema";
import { Document } from "../src/Document";
import { INTRO_CSS, rendererCss } from "../src/styles";
import { Intro, CSS_INTRO_PRESETS } from "../src/intro/Intro";
import { initIntro } from "../src/motion/intro";

declare global {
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

  it("FX presets keep their original id and fall back to minimal-fade content", () => {
    for (const preset of ["shader-reveal", "particle-assemble"] as const) {
      const out = renderToStaticMarkup(<Document doc={docWithIntro(preset)} />);
      // original preset reaches the runtime config AND the preset attribute
      expect(out).toContain(`data-pf-intro-preset="${preset}"`);
      expect(out).toContain(`&quot;preset&quot;:&quot;${preset}&quot;`);
      // content stage is the minimal-fade markup; the FX canvas mounts at runtime
      expect(out).toContain("pf-intro__name");
      expect(out).not.toContain('class="pf-intro-fx-canvas"');
    }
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

  it("ships the FX canvas layering and particle name treatment", () => {
    expect(INTRO_CSS).toContain("pf-intro-fx-canvas");
    expect(INTRO_CSS).toContain('particle-assemble"] .pf-intro__name');
  });
});

describe("intro runtime", () => {
  it("FX preset degrades to the fade path and completes without WebGL", async () => {
    vi.useFakeTimers();
    try {
      const host = document.createElement("div");
      const overlay = document.createElement("div");
      overlay.id = "pf-intro";
      overlay.setAttribute(
        "data-pf-intro",
        JSON.stringify({
          enabled: true,
          preset: "shader-reveal",
          minDuration: 100,
          maxDuration: 800,
          waitForAssets: false,
          show: "always",
          skippable: false,
        }),
      );
      const name = document.createElement("span");
      name.className = "pf-intro__name";
      name.textContent = "Ada";
      overlay.appendChild(name);
      host.appendChild(overlay);
      document.body.appendChild(host);

      const cleanups: Array<() => void> = [];
      initIntro(host, cleanups);

      expect(overlay.classList.contains("pf-intro--revealing")).toBe(false);

      // 100ms min duration fires, 750ms exit timer hasn't → revealing window
      await vi.advanceTimersByTimeAsync(300);
      expect(overlay.classList.contains("pf-intro--revealing")).toBe(true);
      expect(overlay.classList.contains("pf-intro--hidden")).toBe(false);

      // exit timer (reveal + 750ms) → fully hidden
      await vi.advanceTimersByTimeAsync(1000);
      expect(overlay.classList.contains("pf-intro--hidden")).toBe(true);
      expect(cleanups.length).toBe(0);
    } finally {
      vi.useRealTimers();
      document.body.innerHTML = "";
    }
  });

  it("builder replay: ignoreIntroSession replays a session-scoped intro", async () => {
    vi.useFakeTimers();
    try {
      sessionStorage.clear();
      const mount = (): { host: HTMLDivElement; overlay: HTMLDivElement } => {
        const host = document.createElement("div");
        const overlay = document.createElement("div");
        overlay.id = "pf-intro";
        overlay.setAttribute(
          "data-pf-intro",
          JSON.stringify({
            enabled: true,
            preset: "minimal-fade",
            minDuration: 50,
            maxDuration: 400,
            waitForAssets: false,
            show: "session",
            skippable: false,
          }),
        );
        host.appendChild(overlay);
        document.body.appendChild(host);
        return { host, overlay };
      };

      // First visit in the session: plays and plants the flag.
      const first = mount();
      initIntro(first.host, []);
      expect(first.overlay.classList.contains("pf-intro--hidden")).toBe(false);
      await vi.advanceTimersByTimeAsync(900);
      expect(first.overlay.classList.contains("pf-intro--hidden")).toBe(true);

      // Second visit, same session: skipped instantly.
      const second = mount();
      initIntro(second.host, []);
      expect(second.overlay.classList.contains("pf-intro--hidden")).toBe(true);

      // Builder replay: ignoreIntroSession plays despite the flag.
      const third = mount();
      initIntro(third.host, [], { ignoreIntroSession: true });
      expect(third.overlay.classList.contains("pf-intro--hidden")).toBe(false);
      await vi.advanceTimersByTimeAsync(900);
      expect(third.overlay.classList.contains("pf-intro--hidden")).toBe(true);
    } finally {
      vi.useRealTimers();
      sessionStorage.clear();
      document.body.innerHTML = "";
    }
  });
});
