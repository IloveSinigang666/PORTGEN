"use client";

import {
  FONTS,
  FONT_KEYS,
  PALETTES,
  SECTION_LAYOUTS,
  type FontKey,
  type PortfolioDocument,
  type Section,
  type Theme,
} from "@pf/schema";
import { useEditorStore } from "@/lib/store/editor";
import { ColorInput, Field, Select, Slider, Toggle } from "../fields";

const MODE_OPTIONS = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "auto", label: "Follow visitor's system" },
] as const;

const SPACE_OPTIONS = [
  { value: "compact", label: "Compact" },
  { value: "normal", label: "Normal" },
  { value: "airy", label: "Airy" },
] as const;

const FONT_OPTIONS = FONT_KEYS.map((key) => ({ value: key, label: FONTS[key].label }));

const COLOR_FIELDS = [
  { key: "bg", label: "Background" },
  { key: "fg", label: "Text" },
  { key: "muted", label: "Muted text" },
  { key: "surface", label: "Cards & surfaces" },
  { key: "border", label: "Borders" },
  { key: "accent", label: "Accent" },
  { key: "accent2", label: "Accent 2" },
] as const satisfies readonly { key: keyof Theme["colors"]; label: string }[];

export function StyleTab() {
  const doc = useEditorStore((state) => state.doc);
  const selectedId = useEditorStore((state) => state.selectedSectionId);
  const patchTheme = useEditorStore((state) => state.patchTheme);
  const patchSection = useEditorStore((state) => state.patchSection);

  const section = doc.sections.find((entry) => entry.id === selectedId) ?? null;
  const { theme } = doc;

  return (
    <div className="space-y-5">
      {section ? <SectionLayout section={section} patchSection={patchSection} /> : null}

      <div className="border-t border-ink-700 pt-4">
        <h3 className="mb-3 text-xs font-semibold tracking-wide text-neutral-500 uppercase">
          Theme
        </h3>

        <Field label="Mode">
          <Select
            value={theme.mode}
            options={MODE_OPTIONS}
            onChange={(value) => patchTheme((draft) => void (draft.mode = value), "theme:mode")}
          />
        </Field>
      </div>

      <div>
        <h3 className="mb-2 text-xs font-semibold tracking-wide text-neutral-500 uppercase">
          Palette presets
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {PALETTES.map((palette) => (
            <button
              key={palette.id}
              type="button"
              title={palette.label}
              onClick={() =>
                patchTheme((draft) => {
                  draft.colors = { ...palette.colors };
                  draft.mode = palette.mode;
                }, `theme:palette:${palette.id}`)
              }
              className={`overflow-hidden rounded-lg border p-1.5 transition hover:border-neutral-500 ${
                JSON.stringify(theme.colors) === JSON.stringify(palette.colors)
                  ? "border-brand-500"
                  : "border-ink-700"
              }`}
            >
              <div className="flex h-6 overflow-hidden rounded">
                {Object.values(palette.colors).map((color, index) => (
                  <span key={index} style={{ background: color }} className="flex-1" />
                ))}
              </div>
              <span className="mt-1 block text-[10px] text-neutral-400">{palette.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-xs font-semibold tracking-wide text-neutral-500 uppercase">
          Colours
        </h3>
        {COLOR_FIELDS.map((field) => (
          <Field key={field.key} label={field.label}>
            <ColorInput
              value={theme.colors[field.key]}
              onChange={(value) =>
                patchTheme((draft) => {
                  draft.colors[field.key] = value;
                }, `theme:color:${field.key}`)
              }
            />
          </Field>
        ))}
      </div>

      <div className="space-y-3 border-t border-ink-700 pt-4">
        <h3 className="text-xs font-semibold tracking-wide text-neutral-500 uppercase">
          Typography
        </h3>
        <Field label="Display font">
          <Select
            value={theme.fonts.display}
            options={FONT_OPTIONS}
            onChange={(value: FontKey) => patchTheme((draft) => void (draft.fonts.display = value), "theme:font-display")}
          />
        </Field>
        <Field label="Body font">
          <Select
            value={theme.fonts.body}
            options={FONT_OPTIONS}
            onChange={(value: FontKey) => patchTheme((draft) => void (draft.fonts.body = value), "theme:font-body")}
          />
        </Field>
        <Field label="Mono font">
          <Select
            value={theme.fonts.mono}
            options={FONT_OPTIONS}
            onChange={(value: FontKey) => patchTheme((draft) => void (draft.fonts.mono = value), "theme:font-mono")}
          />
        </Field>
      </div>

      <div className="space-y-3 border-t border-ink-700 pt-4">
        <h3 className="text-xs font-semibold tracking-wide text-neutral-500 uppercase">
          Layout feel
        </h3>
        <Field label="Corner radius">
          <Slider
            value={theme.radius}
            min={0}
            max={32}
            onChange={(value) => patchTheme((draft) => void (draft.radius = value), "theme:radius")}
            format={(value) => `${value}px`}
          />
        </Field>
        <Field label="Spacing">
          <Select
            value={theme.space}
            options={SPACE_OPTIONS}
            onChange={(value) => patchTheme((draft) => void (draft.space = value), "theme:space")}
          />
        </Field>
        <Field label="Content width">
          <Slider
            value={theme.maxWidth}
            min={720}
            max={1440}
            step={20}
            onChange={(value) => patchTheme((draft) => void (draft.maxWidth = value), "theme:max-width")}
            format={(value) => `${value}px`}
          />
        </Field>
        <Field label="Heading scale">
          <Slider
            value={theme.headingScale}
            min={0.9}
            max={1.4}
            step={0.05}
            onChange={(value) => patchTheme((draft) => void (draft.headingScale = Number(value.toFixed(2))), "theme:heading-scale")}
            format={(value) => `×${value.toFixed(2)}`}
          />
        </Field>
      </div>
    </div>
  );
}

function SectionLayout({
  section,
  patchSection,
}: {
  section: Section;
  patchSection: (
    id: string,
    patch: (draft: Section) => void,
    coalesceKey?: string,
  ) => void;
}) {
  const layouts = SECTION_LAYOUTS[section.type];
  const options = layouts.map((layout) => ({
    value: layout,
    label: layout.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase()),
  }));

  return (
    <div className="space-y-3 rounded-lg border border-ink-700 bg-ink-900/60 p-3">
      <h3 className="text-xs font-semibold tracking-wide text-neutral-500 uppercase">
        {section.type} section
      </h3>
      <Field label="Layout">
        <Select
          value={section.layout}
          options={options}
          onChange={(value) =>
            patchSection(
              section.id,
              (draft) => {
                (draft as typeof section).layout = value;
              },
              `${section.id}:layout`,
            )
          }
        />
      </Field>
      <Toggle
        checked={section.visible}
        label="Visible on the page"
        onChange={(checked) =>
          patchSection(
            section.id,
            (draft) => {
              (draft as typeof section).visible = checked;
            },
            `${section.id}:visible`,
          )
        }
      />
    </div>
  );
}
