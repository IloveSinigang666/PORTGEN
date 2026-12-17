"use client";

import { type EffectId, type EffectItem, type Section } from "@pf/schema";
import { useEditorStore } from "@/lib/store/editor";
import type { ReactElement } from "react";
import { Field, Select } from "../fields";
import { Slider } from "@/components/ui/Slider";
import { EmptyState } from "@/components/ui/EmptyState";

const EFFECT_META: Record<EffectId, { label: string; hint: string; target: EffectItem["target"] }> = {
  "shader-gradient-mesh": {
    label: "Shader gradient",
    hint: "WebGL animated gradient behind a section",
    target: "section",
  },
  "particle-constellation": {
    label: "Particles",
    hint: "Drifting, linked dots (canvas)",
    target: "section",
  },
  "noise-dissolve": {
    label: "Noise dissolve",
    hint: "Dissolves the intro away",
    target: "intro",
  },
  "cursor-trail": {
    label: "Cursor trail",
    hint: "Glow trail (desktop only)",
    target: "viewport",
  },
  "tilt-cards": {
    label: "3D tilt cards",
    hint: "Cards tilt toward the cursor",
    target: "cards",
  },
  "image-displacement": {
    label: "Image displacement",
    hint: "Warp on hover (needs CORS images)",
    target: "images",
  },
  spotlight: {
    label: "Spotlight",
    hint: "Soft light follows the cursor",
    target: "viewport",
  },
  grain: {
    label: "Film grain",
    hint: "Subtle animated noise overlay",
    target: "viewport",
  },
  confetti: {
    label: "Confetti burst",
    hint: "One-shot celebration on load",
    target: "viewport",
  },
  rain: {
    label: "Rain",
    hint: "Falling streaks with wind",
    target: "viewport",
  },
  snow: {
    label: "Snow",
    hint: "Slow drifting flakes",
    target: "viewport",
  },
  aurora: {
    label: "Aurora",
    hint: "Soft gradient blobs drift behind the page",
    target: "viewport",
  },
  "floating-orbs": {
    label: "Floating orbs",
    hint: "Gentle circles rise up the page",
    target: "viewport",
  },
  "grid-drift": {
    label: "Grid drift",
    hint: "Subtle grid slowly panning, faded at the edges",
    target: "viewport",
  },
  twinkle: {
    label: "Twinkle",
    hint: "Tiny stars pulsing across the page",
    target: "viewport",
  },
  "fluid-flow": {
    label: "Fluid flow",
    hint: "WebGL liquid gradient (heavy)",
    target: "viewport",
  },
  "starfield-3d": {
    label: "3D starfield",
    hint: "Depth particles flying toward you (heavy)",
    target: "viewport",
  },
};

const QUALITY_OPTIONS = [
  { value: "full", label: "Full" },
  { value: "eco", label: "Eco" },
  { value: "off", label: "Off" },
] as const;

/** Effects that can attach to a section host. */
const SECTION_EFFECTS: readonly EffectId[] = [
  "shader-gradient-mesh",
  "particle-constellation",
  "tilt-cards",
  "image-displacement",
];

/** Page-wide (viewport) effects, shown as individual slot rows. */
const VIEWPORT_EFFECTS: readonly EffectId[] = [
  "aurora",
  "floating-orbs",
  "grid-drift",
  "twinkle",
  "cursor-trail",
  "spotlight",
  "grain",
  "confetti",
  "rain",
  "snow",
  "fluid-flow",
  "starfield-3d",
];

/** Cheap overlays that never count against the heavy budget. */
const LIGHT_EFFECTS: ReadonlySet<string> = new Set([
  "tilt-cards",
  "cursor-trail",
  "spotlight",
  "grain",
  "aurora",
  "floating-orbs",
  "grid-drift",
  "twinkle",
]);

export function EffectsTab() {
  const doc = useEditorStore((state) => state.doc);
  const sections = doc.sections;

  // Effect items mutate the whole document via replaceDocument — the list is
  // small and this keeps one code path for schema-valid updates.
  const setEffects = useEditorStore((state) => state.replaceDocument);

  function update(mutate: (effects: typeof doc.effects) => void): void {
    const draft = structuredClone(doc);
    mutate(draft.effects);
    setEffects(draft);
  }

  const heavy = doc.effects.items.filter((item) => !LIGHT_EFFECTS.has(item.effect));
  const overBudget = heavy.length > doc.effects.maxConcurrent;

  const introFx = doc.effects.items.find((item) => item.effect === "noise-dissolve");

  function addItem(effect: EffectId, sectionId: string): void {
    const meta = EFFECT_META[effect];
    // Host id: dedicated slots keep their legacy ids; page-wide effects use
    // their effect id so several can coexist; section effects use the section.
    const id =
      effect === "noise-dissolve"
        ? "intro"
        : effect === "cursor-trail"
          ? "document"
          : SECTION_EFFECTS.includes(effect)
            ? sectionId
            : effect;
    update((effects) => {
      // One effect slot per host: re-adding to the same target replaces the
      // previous effect instead of stacking duplicates.
      effects.items = [
        ...effects.items.filter((item) => item.id !== id),
        {
          id,
          effect,
          target: meta.target,
          options: effect === "tilt-cards" ? { strength: 8 } : effect === "shader-gradient-mesh" ? { speed: 1 } : { density: 1 },
        },
      ];
    });
  }

  function removeItem(id: string): void {
    update((effects) => void (effects.items = effects.items.filter((item) => item.id !== id)));
  }

  function effectChip(item: EffectItem, onRemove: () => void): ReactElement {
    const meta = EFFECT_META[item.effect];
    return (
      <span
        key={`${item.id}:${item.effect}`}
        className="inline-flex items-center gap-1 rounded-lg border border-brand-500/40 bg-accent-soft px-2 py-1 text-[11px] font-medium text-fg"
      >
        {meta.label}
        <button
          type="button"
          aria-label={`Remove ${meta.label}`}
          onClick={onRemove}
          className="text-fg-faint transition hover:text-red-400"
        >
          ×
        </button>
      </span>
    );
  }

  function sectionOptionsEditor(item: EffectItem, sectionId: string): ReactElement | null {
    if (item.effect === "shader-gradient-mesh") {
      return (
        <div className="mt-2 pl-1">
          <Field label="Gradient speed">
            <Slider
              ariaLabel="Gradient speed"
              value={Number(item.options.speed ?? 1)}
              min={0.2}
              max={3}
              step={0.1}
              onChange={(value) =>
                update((effects) => {
                  const target = effects.items.find((entry) => entry.id === sectionId && entry.effect === "shader-gradient-mesh");
                  if (target) target.options.speed = value;
                })
              }
              format={(value) => `×${value.toFixed(1)}`}
            />
          </Field>
        </div>
      );
    }
    if (item.effect === "particle-constellation") {
      return (
        <div className="mt-2 pl-1">
          <Field label="Density">
            <Slider
              ariaLabel="Particle density"
              value={Number(item.options.density ?? 1)}
              min={0.2}
              max={2}
              step={0.1}
              onChange={(value) =>
                update((effects) => {
                  const target = effects.items.find((entry) => entry.id === sectionId && entry.effect === "particle-constellation");
                  if (target) target.options.density = value;
                })
              }
              format={(value) => `×${value.toFixed(1)}`}
            />
          </Field>
        </div>
      );
    }
    if (item.effect === "tilt-cards") {
      return (
        <div className="mt-2 pl-1">
          <Field label="Tilt strength">
            <Slider
              ariaLabel="Tilt strength"
              value={Number(item.options.strength ?? 8)}
              min={2}
              max={16}
              onChange={(value) =>
                update((effects) => {
                  const target = effects.items.find((entry) => entry.id === sectionId && entry.effect === "tilt-cards");
                  if (target) target.options.strength = value;
                })
              }
              format={(value) => `${value}°`}
            />
          </Field>
        </div>
      );
    }
    return null;
  }

  return (
    <div className="space-y-4">
      <Field label="Quality" hint="auto-downgrades to eco on low-end devices">
        <Select
          value={doc.effects.quality}
          options={QUALITY_OPTIONS}
          onChange={(value) => update((effects) => void (effects.quality = value))}
        />
      </Field>

      <Field label="Max heavy effects per page" hint="the rest fall back to CSS">
        <Slider
          ariaLabel="Max heavy effects"
          value={doc.effects.maxConcurrent}
          min={1}
          max={3}
          onChange={(value) => update((effects) => void (effects.maxConcurrent = value))}
        />
      </Field>

      {overBudget ? (
        <p role="alert" className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-300">
          {heavy.length} heavy effects on one page. Only the first{" "}
          {doc.effects.maxConcurrent} will mount; the rest fall back to CSS.
        </p>
      ) : null}

      {/* ---- page-wide slots ---- */}
      <div className="space-y-2">
        <p className="text-[11px] font-semibold tracking-wide text-fg-faint uppercase">Page-wide</p>

        <div className="rounded-xl border border-line bg-card/40 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-medium text-fg">Intro overlay</span>
            {introFx ? (
              effectChip(introFx, () => removeItem(introFx.id))
            ) : (
              <button
                type="button"
                onClick={() => addItem("noise-dissolve", "")}
                className="rounded-lg border border-dashed border-line px-2.5 py-1 text-[11px] text-fg-muted transition hover:border-brand-500 hover:text-brand-500"
              >
                + Add
              </button>
            )}
          </div>
          <p className="mt-1 text-[11px] text-fg-faint">{EFFECT_META["noise-dissolve"].hint}</p>
        </div>

        {VIEWPORT_EFFECTS.map((effect) => {
          const item = doc.effects.items.find((entry) => entry.effect === effect);
          const meta = EFFECT_META[effect];
          return (
            <div key={effect} className="rounded-xl border border-line bg-card/40 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-fg">{meta.label}</span>
                {item ? (
                  effectChip(item, () => removeItem(item.id))
                ) : (
                  <button
                    type="button"
                    onClick={() => addItem(effect, "")}
                    className="rounded-lg border border-dashed border-line px-2.5 py-1 text-[11px] text-fg-muted transition hover:border-brand-500 hover:text-brand-500"
                  >
                    + Add
                  </button>
                )}
              </div>
              <p className="mt-1 text-[11px] text-fg-faint">{meta.hint}</p>
            </div>
          );
        })}
      </div>
      {/* ---- per-section slots ---- */}
      <div className="space-y-2">
        <p className="text-[11px] font-semibold tracking-wide text-fg-faint uppercase">Sections</p>
        {sections.map((section: Section) => {
          const mounted = doc.effects.items.filter((item) => item.id === section.id);
          return (
            <div key={section.id} className="rounded-xl border border-line bg-card/40 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-medium capitalize text-fg">{section.type}</span>
                <span className="text-[10px] text-fg-faint">{section.layout}</span>
              </div>

              {mounted.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {mounted.map((item) => effectChip(item, () => removeItem(item.id)))}
                </div>
              ) : (
                <p className="mt-1 text-[11px] text-fg-faint">No effects on this section.</p>
              )}

              {mounted.map((item) => sectionOptionsEditor(item, section.id))}

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {SECTION_EFFECTS.filter(
                  (effect) => !mounted.some((item) => item.effect === effect),
                ).map((effect) => (
                  <button
                    key={effect}
                    type="button"
                    title={EFFECT_META[effect].hint}
                    onClick={() => addItem(effect, section.id)}
                    className="rounded-lg border border-dashed border-line px-2 py-1 text-[11px] text-fg-muted transition hover:border-brand-500 hover:text-brand-500"
                  >
                    + {EFFECT_META[effect].label}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {sections.length === 0 ? (
        <EmptyState title="No sections yet" hint="Add a section first, then give it effects." />
      ) : null}

      <p className="rounded-lg border border-line bg-card/60 p-3 text-[11px] leading-relaxed text-fg-faint">
        Effects degrade gracefully: no WebGL, a low-end device, reduced motion or
        a CORS-locked image each fall back to a CSS treatment. Exports report
        any downgrades.
      </p>
    </div>
  );
}
