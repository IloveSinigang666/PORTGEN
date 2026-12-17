import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Field } from "@/components/ui/Field";
import { Slider } from "@/components/ui/Slider";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { PresetCard } from "@/components/ui/PresetCard";
import { IconButton } from "@/components/ui/IconButton";
import { SwatchField } from "@/components/ui/SwatchField";
import { EmptyState } from "@/components/ui/EmptyState";
import { HeroDemo } from "@/components/landing/hero-demo";
import { THEME_BOOTSTRAP, currentTheme } from "@/lib/theme";

describe("ui primitives (Phase A)", () => {
  it("Field renders label, control and hint", () => {
    const out = renderToStaticMarkup(
      <Field label="Speed" hint="how fast it moves">
        <input />
      </Field>,
    );
    expect(out).toContain("Speed");
    expect(out).toContain("how fast it moves");
  });

  it("Slider exposes range + numeric input with accessible names", () => {
    const out = renderToStaticMarkup(
      <Slider value={12} min={0} max={100} onChange={() => {}} ariaLabel="Strength" />,
    );
    expect(out).toContain('type="range"');
    expect(out).toContain('type="number"');
    expect(out).toContain("Strength");
  });

  it("SegmentedControl marks the active option and wires others", () => {
    const out = renderToStaticMarkup(
      <SegmentedControl
        ariaLabel="Device"
        value="tablet"
        options={[
          { value: "desktop", label: "Desktop" },
          { value: "tablet", label: "Tablet" },
          { value: "mobile", label: "Mobile" },
        ]}
        onChange={() => {}}
      />,
    );
    expect((out.match(/aria-pressed="true"/g) ?? []).length).toBe(1);
    expect(out).toContain("Desktop");
    expect(out).toContain("Tablet");
    expect(out).toContain("Mobile");
  });

  it("PresetCard renders preview, selected state and badge", () => {
    const out = renderToStaticMarkup(
      <PresetCard
        label="Wave"
        hint="per-char wave"
        selected
        badge="32"
        onClick={() => {}}
        preview={<span>demo</span>}
      />,
    );
    expect(out).toContain("Wave");
    expect(out).toContain("demo");
    expect(out).toContain("aria-pressed=");
    expect(out).toContain("32");
  });

  it("IconButton carries an accessible name", () => {
    const out = renderToStaticMarkup(
      <IconButton label="Undo">
        <span>↶</span>
      </IconButton>,
    );
    expect(out).toContain('aria-label="Undo"');
    expect(out).toContain('title="Undo"');
  });

  it("SwatchField renders swatch + hex input with safe fallback", () => {
    const ok = renderToStaticMarkup(
      <SwatchField label="Background" value="#101014" onChange={() => {}} />,
    );
    expect(ok).toContain('value="#101014"');
    const broken = renderToStaticMarkup(
      <SwatchField label="Background" value="not-a-color" onChange={() => {}} />,
    );
    expect(broken).toContain('value="#000000"');
  });

  it("EmptyState renders title, hint and accent blob", () => {
    const out = renderToStaticMarkup(<EmptyState title="Nothing here yet" hint="Add one" />);
    expect(out).toContain("Nothing here yet");
    expect(out).toContain("Add one");
    expect(out).toContain("bg-accent-soft");
  });

  it("theme bootstrap script reads storage + media query", () => {
    expect(THEME_BOOTSTRAP).toContain("pf-editor-theme");
    expect(THEME_BOOTSTRAP).toContain("prefers-color-scheme");
    expect(THEME_BOOTSTRAP).toContain("dataset.theme");
  });

  it("currentTheme defaults to dark outside the browser", () => {
    expect(currentTheme()).toBe("dark");
  });
});

describe("landing hero demo", () => {
  it("SSR renders only the frame chrome — demo content mounts client-side", () => {
    // The demo document bakes module-scope section UUIDs into its markup, so
    // any SSR'd copy would mismatch the client render on every load. The
    // frame chrome is server-rendered; the Document mounts after hydration.
    const out = renderToStaticMarkup(<HeroDemo />);
    expect(out).toContain("yourname.com");
    expect(out).not.toContain("pf-document");
    expect(out).not.toContain("data-pf-section-id");
  });
});
