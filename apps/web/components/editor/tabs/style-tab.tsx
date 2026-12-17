"use client";

import {
  FONTS,
  FONT_KEYS,
  PALETTES,
  SECTION_LAYOUTS,
  type FontKey,
  type Section,
  type Theme,
} from "@pf/schema";
import { useEditorStore } from "@/lib/store/editor";
import { Slider } from "@/components/ui/Slider";
import { SwatchField } from "@/components/ui/SwatchField";
import { Field, Select, Toggle } from "../fields";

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

const COLOR_FIELDS = [
  { key: "bg", label: "Background" },
  { key: "fg", label: "Text" },
  { key: "muted", label: "Muted text" },
  { key: "surface", label: "Cards & surfaces" },
  { key: "border", label: "Borders" },
  { key: "accent", label: "Accent" },
  { key: "accent2", label: "Accent 2" },
] as const satisfies readonly { key: keyof Theme["colors"]; label: string }[];

const BUTTON_STYLE_OPTIONS = [
  { value: "solid", label: "Solid" },
  { value: "outline", label: "Outline" },
  { value: "soft", label: "Soft" },
] as const;

const BUTTON_SIZE_OPTIONS = [
  { value: "sm", label: "Small" },
  { value: "md", label: "Medium" },
  { value: "lg", label: "Large" },
] as const;

const BUTTON_HOVER_OPTIONS = [
  { value: "lift", label: "Lift" },
  { value: "glow", label: "Glow" },
  { value: "fill", label: "Fill sweep" },
  { value: "none", label: "None" },
] as const;

export function StyleTab() {
  const doc = useEditorStore((state) => state.doc);
  const selectedId = useEditorStore((state) => state.selectedSectionId);
  const patchTheme = useEditorStore((state) => state.patchTheme);
  const patchSection = useEditorStore((state) => state.patchSection);

  const section = doc.sections.find((entry) => entry.id === selectedId) ?? null;
  const { theme } = doc;
  const activePalette = PALETTES.find(
    (palette) => JSON.stringify(theme.colors) === JSON.stringify(palette.colors),
  );

  return (
    <div className="space-y-5">
      {section ? <SectionLayout section={section} patchSection={patchSection} /> : null}

      <div className="border-t border-line pt-4">
        <h3 className="mb-3 text-[11px] font-semibold tracking-wide text-fg-faint uppercase">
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
        <h3 className="mb-2 text-[11px] font-semibold tracking-wide text-fg-faint uppercase">
          Palette presets
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {PALETTES.map((palette) => {
            const selected = activePalette?.id === palette.id;
            return (
              <button
                key={palette.id}
                type="button"
                title={palette.label}
                aria-pressed={selected}
                onClick={() =>
                  patchTheme((draft) => {
                    draft.colors = { ...palette.colors };
                    draft.mode = palette.mode;
                  }, `theme:palette:${palette.id}`)
                }
                className={`overflow-hidden rounded-xl border p-1.5 transition ${
                  selected
                    ? "border-brand-500 bg-accent-soft"
                    : "border-line bg-card hover:border-line-strong hover:bg-card-hover"
                }`}
              >
                <span className="flex h-6 overflow-hidden rounded-lg">
                  {Object.values(palette.colors).map((color, index) => (
                    <span key={index} style={{ background: color }} className="flex-1" />
                  ))}
                </span>
                <span className="mt-1 block text-[11px] text-fg-muted">{palette.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-[11px] font-semibold tracking-wide text-fg-faint uppercase">
          Colours
        </h3>
        {COLOR_FIELDS.map((field) => (
          <SwatchField
            key={field.key}
            label={field.label}
            value={theme.colors[field.key]}
            onChange={(value) =>
              patchTheme((draft) => {
                draft.colors[field.key] = value;
              }, `theme:color:${field.key}`)
            }
          />
        ))}
      </div>

      <div className="space-y-3 border-t border-line pt-4">
        <h3 className="text-[11px] font-semibold tracking-wide text-fg-faint uppercase">
          Typography
        </h3>
        <FontField
          label="Display font"
          value={theme.fonts.display}
          onChange={(value) => patchTheme((draft) => void (draft.fonts.display = value), "theme:font-display")}
        />
        <FontField
          label="Body font"
          value={theme.fonts.body}
          onChange={(value) => patchTheme((draft) => void (draft.fonts.body = value), "theme:font-body")}
        />
        <FontField
          label="Mono font"
          value={theme.fonts.mono}
          onChange={(value) => patchTheme((draft) => void (draft.fonts.mono = value), "theme:font-mono")}
        />
      </div>

      <div className="space-y-3 border-t border-line pt-4">
        <h3 className="text-[11px] font-semibold tracking-wide text-fg-faint uppercase">
          Buttons
        </h3>
        <Field label="Button style">
          <Select
            value={theme.button.style}
            options={BUTTON_STYLE_OPTIONS}
            onChange={(value) =>
              patchTheme((draft) => void (draft.button.style = value), "theme:button-style")
            }
          />
        </Field>
        <Field label="Button size" hint="scales every button on the site">
          <Select
            value={theme.button.size}
            options={BUTTON_SIZE_OPTIONS}
            onChange={(value) =>
              patchTheme((draft) => void (draft.button.size = value), "theme:button-size")
            }
          />
        </Field>
        <Field label="Hover effect">
          <Select
            value={theme.button.hover}
            options={BUTTON_HOVER_OPTIONS}
            onChange={(value) =>
              patchTheme((draft) => void (draft.button.hover = value), "theme:button-hover")
            }
          />
        </Field>
      </div>

      <div className="space-y-3 border-t border-line pt-4">
        <h3 className="text-[11px] font-semibold tracking-wide text-fg-faint uppercase">
          Layout feel
        </h3>
        <Field label="Corner radius">
          <Slider
            ariaLabel="Corner radius"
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
            ariaLabel="Content width"
            value={theme.maxWidth}
            min={720}
            max={1440}
            step={20}
            onChange={(value) => patchTheme((draft) => void (draft.maxWidth = value), "theme:max-width")}
            format={(value) => `${value}px`}
          />
        </Field>
        <Field label="Heading scale" hint="scales every heading site-wide">
          <Slider
            ariaLabel="Heading scale"
            value={theme.headingScale}
            min={0.9}
            max={1.4}
            step={0.05}
            onChange={(value) => patchTheme((draft) => void (draft.headingScale = Number(value.toFixed(2))), "theme:heading-scale")}
            format={(value) => `×${value.toFixed(2)}`}
          />
        </Field>
        <Field label="Body scale" hint="sizes paragraph text site-wide">
          <Slider
            ariaLabel="Body scale"
            value={theme.bodyScale}
            min={0.9}
            max={1.3}
            step={0.05}
            onChange={(value) => patchTheme((draft) => void (draft.bodyScale = Number(value.toFixed(2))), "theme:body-scale")}
            format={(value) => `×${value.toFixed(2)}`}
          />
        </Field>
      </div>
    </div>
  );
}

/**
 * Font picker rendered as specimens: every option is drawn in its own
 * typeface so the choice is visible before committing.
 */
function FontField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: FontKey;
  onChange: (value: FontKey) => void;
}) {
  return (
    <details className="rounded-xl border border-line bg-card/40">
      <summary className="flex cursor-pointer items-center justify-between px-3 py-2.5 text-[13px] text-fg">
        <span>{label}</span>
        <span className="text-xs text-fg-muted" style={{ fontFamily: FONTS[value].stack }}>
          {FONTS[value].label}
        </span>
      </summary>
      <div className="space-y-1 p-2 pt-0">
        {FONT_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={key === value}
            onClick={() => onChange(key)}
            className={`block w-full rounded-lg border px-3 py-2 text-left transition ${
              key === value
                ? "border-brand-500 bg-accent-soft"
                : "border-transparent hover:border-line hover:bg-card-hover"
            }`}
          >
            <span className="block text-sm text-fg" style={{ fontFamily: FONTS[key].stack }}>
              The quick brown fox
            </span>
            <span className="block text-[11px] text-fg-faint">{FONTS[key].label}</span>
          </button>
        ))}
      </div>
    </details>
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
    <div className="space-y-3 rounded-xl border border-line bg-card/40 p-3">
      <h3 className="text-[11px] font-semibold tracking-wide text-fg-faint uppercase">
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
