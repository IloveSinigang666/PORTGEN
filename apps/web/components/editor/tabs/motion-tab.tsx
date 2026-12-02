"use client";

import { useRef, type CSSProperties } from "react";
import {
  SLOTS,
  type MotionPresetId,
  type MotionRef,
  type Section,
  type SlotOwner,
} from "@pf/schema";
import { MOTION_PRESETS, presetsForSlot, presetById } from "@pf/renderer";
import { useEditorStore } from "@/lib/store/editor";
import { PresetCard } from "@/components/ui/PresetCard";
import { Field, IconBtn, Select, Slider } from "../fields";

const TRIGGER_OPTIONS = [
  { value: "scroll", label: "On scroll into view" },
  { value: "load", label: "On page load" },
  { value: "hover", label: "On hover" },
] as const;

const EASING_OPTIONS = [
  { value: "expo-out", label: "Expo out (default)" },
  { value: "ease-out", label: "Ease out" },
  { value: "linear", label: "Linear" },
  { value: "spring", label: "Spring" },
] as const;

const REPEAT_OPTIONS = [
  { value: "none", label: "Play once" },
  { value: "loop", label: "Loop" },
] as const;

const CATEGORY_ORDER = ["entrance", "text", "emphasis", "number", "theme"] as const;

export function MotionTab() {
  const doc = useEditorStore((state) => state.doc);
  const selectedId = useEditorStore((state) => state.selectedSectionId);
  const patchSection = useEditorStore((state) => state.patchSection);

  const section = doc.sections.find((entry) => entry.id === selectedId) ?? null;

  if (!section) {
    return (
      <p className="rounded-lg border border-dashed border-ink-700 p-4 text-center text-sm text-neutral-500">
        Select a section to attach animation to its parts.
      </p>
    );
  }

  const slots = SLOTS[section.type as SlotOwner];

  function addMotion(preset: MotionPresetId, target: string): void {
    patchSection(
      section!.id,
      (draft) => {
        draft.motions = [
          ...draft.motions.filter((ref) => ref.target !== target),
          { preset, target, trigger: "scroll", delay: 0, duration: 700, repeat: "none" },
        ];
      },
      `${preset}:${target}`,
    );
  }

  function patchMotion(index: number, patch: Partial<MotionRef>): void {
    patchSection(
      section!.id,
      (draft) => {
        draft.motions = draft.motions.map((ref, i) => (i === index ? { ...ref, ...patch } : ref));
      },
      `motion-edit:${index}`,
    );
  }

  function removeMotion(index: number): void {
    patchSection(
      section!.id,
      (draft) => {
        draft.motions = draft.motions.filter((_, i) => i !== index);
      },
      `motion-remove:${index}`,
    );
  }

  function replay(): void {
    const canvas = document.querySelector(".pf-editor-scroll");
    window.__pf?.replay?.(canvas ?? undefined);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs text-neutral-500">
          {section.motions.length}/6 animations on this section
        </span>
        <button
          type="button"
          onClick={replay}
          className="rounded-md border border-ink-700 px-2.5 py-1 text-xs text-neutral-300 transition hover:border-brand-500 hover:text-brand-400"
        >
          ▶ Replay section
        </button>
      </div>

      {section.motions.map((ref, index) => (
        <MotionRow
          key={`${ref.target}:${ref.preset}:${index}`}
          ref_={ref}
          sectionType={section.type}
          onPatch={(patch) => patchMotion(index, patch)}
          onRemove={() => removeMotion(index)}
        />
      ))}

      <div className="border-t border-ink-700 pt-3">
        <p className="mb-2 text-xs font-semibold tracking-wide text-neutral-500 uppercase">
          Add animation
        </p>
        {slots.map((slot) => (
          <SlotPicker key={slot} slot={slot} owner={section.type as SlotOwner} onPick={addMotion} />
        ))}
      </div>
    </div>
  );
}

const SPLIT_PRESETS = new Set(["split-stagger", "word-stagger", "wave", "blur-stagger", "typewriter", "scramble"]);

/**
 * Live preset preview: a real element carrying the preset's data attributes.
 * Hover replays it through the actual motion runtime — the tile demonstrates
 * the exact CSS the visitor gets (plan §11.6).
 */
function MotionDemo({ presetId, category }: { presetId: string; category: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isNumber = category === "number";
  const isSplit = SPLIT_PRESETS.has(presetId);
  const text = isNumber ? "42" : "Aa";

  function replay(): void {
    window.__pf?.replay?.(ref.current ?? undefined);
  }

  return (
    <span
      ref={ref}
      onMouseEnter={replay}
      data-pf-motion={presetId}
      data-pf-trigger="load"
      data-pf-duration="700"
      className="pf-in block cursor-pointer py-1 text-sm font-semibold text-fg"
    >
      {isSplit ? (
        <span data-pf-split-root aria-hidden="true">
          <span aria-hidden="true">
            {text.split("").map((char, index) => (
              <span key={index} data-pf-split-char="char" style={{ "--pf-i": index } as CSSProperties}>
                {char}
              </span>
            ))}
          </span>
        </span>
      ) : isNumber ? (
        <span data-pf-count="42">{text}</span>
      ) : (
        text
      )}
    </span>
  );
}

function SlotPicker({
  slot,
  owner,
  onPick,
}: {
  slot: string;
  owner: SlotOwner;
  onPick: (preset: MotionPresetId, target: string) => void;
}) {
  const presets = presetsForSlot(owner, slot);
  const taken = useEditorStore((state) => {
    const id = state.selectedSectionId;
    const section = state.doc.sections.find((entry) => entry.id === id);
    return section?.motions.some((ref) => ref.target === slot) ?? false;
  });

  return (
    <details className="rounded-xl border border-line bg-card/40">
      <summary className="flex cursor-pointer items-center justify-between px-3 py-2.5 text-[13px] text-fg">
        <span className="font-mono">{slot}</span>
        <span className={taken ? "text-brand-500" : "text-fg-faint"}>
          {taken ? "animated" : `${presets.length} presets`}
        </span>
      </summary>
      <div className="grid grid-cols-2 gap-2 p-2.5 pt-0">
        {presets.map((preset) => (
          <PresetCard
            key={preset.id}
            label={preset.label}
            selected={false}
            badge={preset.requiresJs ? "JS" : undefined}
            hint={preset.requiresJs ? "Needs JavaScript" : "Works without JS"}
            onClick={() => onPick(preset.id, slot)}
            preview={<MotionDemo presetId={preset.id} category={preset.category} />}
          />
        ))}
      </div>
    </details>
  );
}

function MotionRow({
  ref_,
  sectionType,
  onPatch,
  onRemove,
}: {
  ref_: MotionRef;
  sectionType: Section["type"];
  onPatch: (patch: Partial<MotionRef>) => void;
  onRemove: () => void;
}) {
  const preset = presetById(ref_.preset);
  const isSplit = ["split-stagger", "word-stagger", "wave", "blur-stagger", "typewriter", "scramble"].includes(
    ref_.preset,
  );

  const slotOwner = SLOTS[sectionType as SlotOwner];

  return (
    <div className="rounded-lg border border-brand-500/40 bg-brand-500/5 p-3">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-neutral-200">
          {preset?.label ?? ref_.preset}
          <span className="ml-2 font-mono text-[10px] text-neutral-500">{ref_.target}</span>
        </span>
        <IconBtn label="Remove animation" onClick={onRemove} danger>
          ×
        </IconBtn>
      </div>

      <div className="space-y-2.5">
        {slotOwner.includes(ref_.target as never) ? null : (
          <p className="text-[10px] text-amber-400">Unknown slot for this section type</p>
        )}

        <Field label="Trigger">
          <Select
            value={ref_.trigger}
            options={TRIGGER_OPTIONS}
            onChange={(value) => onPatch({ trigger: value })}
          />
        </Field>

        <Field label="Delay">
          <Slider
            value={ref_.delay}
            min={0}
            max={2000}
            step={20}
            onChange={(value) => onPatch({ delay: value })}
            format={(value) => `${value}ms`}
          />
        </Field>

        <Field label="Duration">
          <Slider
            value={ref_.duration}
            min={100}
            max={3000}
            step={50}
            onChange={(value) => onPatch({ duration: value })}
            format={(value) => `${value}ms`}
          />
        </Field>

        {isSplit ? (
          <Field label="Stagger" hint="per character/word">
            <Slider
              value={ref_.stagger ?? 24}
              min={0}
              max={200}
              step={4}
              onChange={(value) => onPatch({ stagger: value })}
              format={(value) => `${value}ms`}
            />
          </Field>
        ) : null}

        <Field label="Easing">
          <Select
            value={ref_.easing ?? "expo-out"}
            options={EASING_OPTIONS}
            onChange={(value) => onPatch({ easing: value })}
          />
        </Field>

        <Field label="Repeat">
          <Select
            value={ref_.repeat}
            options={REPEAT_OPTIONS}
            onChange={(value) => onPatch({ repeat: value })}
          />
        </Field>
      </div>
    </div>
  );
}

export const MOTION_CATEGORY_COUNT = CATEGORY_ORDER.length;
export { MOTION_PRESETS };
