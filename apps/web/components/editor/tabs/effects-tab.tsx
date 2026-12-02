"use client";

import { EFFECT_IDS, type EffectId, type EffectItem, type Section } from "@pf/schema";
import { useEditorStore } from "@/lib/store/editor";
import { Field, Select, Slider } from "../fields";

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
    hint: "Glow trail — desktop only",
    target: "viewport",
  },
  "tilt-cards": {
    label: "3D tilt cards",
    hint: "Cards tilt toward the cursor",
    target: "cards",
  },
  "image-displacement": {
    label: "Image displacement",
    hint: "Warp on hover — needs CORS images",
    target: "images",
  },
};

const EFFECT_OPTIONS: readonly (keyof typeof EFFECT_META)[] = EFFECT_IDS;

const QUALITY_OPTIONS = [
  { value: "full", label: "Full" },
  { value: "eco", label: "Eco (30fps, low-end devices)" },
  { value: "off", label: "Off" },
] as const;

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

  const heavy = doc.effects.items.filter((item) => item.effect !== "tilt-cards" && item.effect !== "cursor-trail");
  const overBudget = heavy.length > doc.effects.maxConcurrent;

  function addItem(effect: EffectId, sectionId: string): void {
    const meta = EFFECT_META[effect];
    const id = effect === "noise-dissolve" ? "intro" : effect === "cursor-trail" ? "document" : sectionId;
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
          value={doc.effects.maxConcurrent}
          min={1}
          max={3}
          onChange={(value) => update((effects) => void (effects.maxConcurrent = value))}
        />
      </Field>

      {overBudget ? (
        <p role="alert" className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-300">
          {heavy.length} heavy effects on one page — only the first{" "}
          {doc.effects.maxConcurrent} will mount; the rest fall back to CSS.
        </p>
      ) : null}

      <div className="space-y-2">
        {doc.effects.items.map((item, index) => {
          const meta = EFFECT_META[item.effect];
          const section = sections.find((entry) => entry.id === item.id);
          return (
            <div key={`${item.id}:${item.effect}`} className="rounded-lg border border-brand-500/40 bg-brand-500/5 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-neutral-200">{meta.label}</span>
                <button
                  type="button"
                  aria-label="Remove effect"
                  onClick={() => update((effects) => void (effects.items = effects.items.filter((_, i) => i !== index)))}
                  className="h-6 w-6 rounded border border-ink-700 text-xs text-red-400 transition hover:border-red-500"
                >
                  ×
                </button>
              </div>
              <p className="mt-1 text-[10px] text-neutral-500">
                {item.target === "viewport"
                  ? "whole page"
                  : item.target === "intro"
                    ? "intro overlay"
                    : `section: ${section ? (section as Section).type : item.id.slice(0, 8)}`}
              </p>

              {item.effect === "shader-gradient-mesh" ? (
                <div className="mt-2">
                  <Field label="Speed">
                    <Slider
                      value={Number(item.options.speed ?? 1)}
                      min={0.2}
                      max={3}
                      step={0.1}
                      onChange={(value) =>
                        update((effects) => void (effects.items[index]!.options.speed = value))
                      }
                      format={(value) => `×${value.toFixed(1)}`}
                    />
                  </Field>
                </div>
              ) : null}

              {item.effect === "particle-constellation" ? (
                <div className="mt-2">
                  <Field label="Density">
                    <Slider
                      value={Number(item.options.density ?? 1)}
                      min={0.2}
                      max={2}
                      step={0.1}
                      onChange={(value) =>
                        update((effects) => void (effects.items[index]!.options.density = value))
                      }
                      format={(value) => `×${value.toFixed(1)}`}
                    />
                  </Field>
                </div>
              ) : null}

              {item.effect === "tilt-cards" ? (
                <div className="mt-2">
                  <Field label="Strength">
                    <Slider
                      value={Number(item.options.strength ?? 8)}
                      min={2}
                      max={16}
                      onChange={(value) =>
                        update((effects) => void (effects.items[index]!.options.strength = value))
                      }
                      format={(value) => `${value}°`}
                    />
                  </Field>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {doc.effects.items.length < 6 ? (
        <div className="border-t border-ink-700 pt-3">
          <p className="mb-2 text-xs font-semibold tracking-wide text-neutral-500 uppercase">
            Add effect
          </p>
          <div className="space-y-3">
            {EFFECT_OPTIONS.map((effect) => (
              <div key={effect} className="rounded-lg border border-ink-700 bg-ink-900/40 p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="block text-xs font-medium text-neutral-200">
                      {EFFECT_META[effect].label}
                    </span>
                    <span className="block text-[10px] text-neutral-500">
                      {EFFECT_META[effect].hint}
                    </span>
                  </div>
                </div>
                {EFFECT_META[effect].target === "section" || EFFECT_META[effect].target === "cards" || EFFECT_META[effect].target === "images" ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {sections.map((section) => (
                      <button
                        key={section.id}
                        type="button"
                        onClick={() => addItem(effect, section.id)}
                        className="rounded-md border border-ink-700 px-2 py-1 text-[10px] text-neutral-300 transition hover:border-brand-500 hover:text-brand-400"
                      >
                        + {section.type}
                      </button>
                    ))}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => addItem(effect, "")}
                    className="mt-2 rounded-md border border-ink-700 px-2 py-1 text-[10px] text-neutral-300 transition hover:border-brand-500 hover:text-brand-400"
                  >
                    + {EFFECT_META[effect].target === "viewport" ? "whole page" : "intro"}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <p className="rounded-lg border border-ink-700 bg-ink-900/60 p-3 text-[11px] leading-relaxed text-neutral-500">
        Effects degrade gracefully: no WebGL, a low-end device, reduced motion or
        a CORS-locked image each fall back to a CSS treatment. Exports report
        any downgrades.
      </p>
    </div>
  );
}
