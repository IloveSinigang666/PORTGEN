"use client";

import { INTRO_PRESET_IDS, type Intro } from "@pf/schema";
import { resetIntroSession } from "@pf/renderer";
import { useEditorStore } from "@/lib/store/editor";
import { PresetCard } from "@/components/ui/PresetCard";
import { Field, Select, Slider, TextInput, Toggle } from "../fields";

const PRESET_META: Record<string, { label: string; hint: string }> = {
  "counter-curtain": { label: "Counter curtain", hint: "0→100 then panels part" },
  "name-mask": { label: "Name mask", hint: "clip-path reveal" },
  "split-shutter": { label: "Split shutter", hint: "panels split apart" },
  "circle-wipe": { label: "Circle wipe", hint: "circle collapses" },
  "typewriter-decode": { label: "Decode", hint: "scramble resolves" },
  "minimal-fade": { label: "Minimal fade", hint: "quiet 300ms" },
  gate: { label: "Enter gate", hint: "click-to-enter (+audio)" },
  "shader-reveal": { label: "Shader reveal", hint: "WebGL gradient dissolves away" },
  "particle-assemble": { label: "Particles", hint: "particles form your initial" },
  terminal: { label: "Terminal", hint: "monospace boot lines type out" },
  "ring-count": { label: "Ring count", hint: "circular progress around 0→100" },
  "letter-cascade": { label: "Letter cascade", hint: "name letters drop in" },
  blinds: { label: "Blinds", hint: "slats lift away on reveal" },
  "barcode-scan": { label: "Scan line", hint: "light bar sweeps the overlay" },
  "neon-sign": { label: "Neon sign", hint: "name glows like a tube" },
};

const SHOW_OPTIONS = [
  { value: "session", label: "Once per session (recommended)" },
  { value: "always", label: "Every visit" },
] as const;

export function IntroTab() {
  const intro = useEditorStore((state) => state.doc.intro);
  const patchIntro = useEditorStore((state) => state.patchIntro);
  const bumpIntroReplay = useEditorStore((state) => state.bumpIntroReplay);
  const docName = useEditorStore((state) => state.doc.meta.name);

  function patch(patch: Partial<Intro>, key: string): void {
    patchIntro((draft) => Object.assign(draft, patch), key);
    // Live preview: remount the canvas intro with the new config so changes
    // are visible immediately instead of only after pressing Replay.
    bumpIntroReplay();
  }

  function replay(): void {
    resetIntroSession();
    bumpIntroReplay();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Toggle
          checked={intro.enabled}
          label="Intro enabled"
          onChange={(checked) => patch({ enabled: checked }, "intro:enabled")}
        />
        <button
          type="button"
          onClick={replay}
          disabled={!intro.enabled}
          className="rounded-md border border-line px-2.5 py-1 text-xs text-fg-muted transition hover:border-brand-500 hover:text-brand-400 disabled:opacity-40"
        >
          ▶ Replay intro
        </button>
      </div>

      {intro.enabled ? (
        <>
          <div className="grid grid-cols-2 gap-2">
            {INTRO_PRESET_IDS.map((preset) => {
              const meta = PRESET_META[preset]!;
              return (
                <PresetCard
                  key={preset}
                  label={meta.label}
                  hint={meta.hint}
                  selected={intro.preset === preset}
                  onClick={() => {
                    const next: Partial<Intro> = { preset };
                    if (preset === "gate" && !intro.gate) next.gate = { label: "Enter" };
                    patch(next, `intro:preset:${preset}`);
                  }}
                />
              );
            })}
          </div>

          <Field label="Minimum duration" hint="how long it always stays up">
            <Slider
              value={intro.minDuration}
              min={0}
              max={2500}
              step={100}
              onChange={(value) => patch({ minDuration: value }, "intro:min")}
              format={(value) => `${(value / 1000).toFixed(1)}s`}
            />
          </Field>

          <Field label="Hard cap" hint="the visitor can never be trapped longer">
            <Slider
              value={intro.maxDuration}
              min={800}
              max={4000}
              step={100}
              onChange={(value) => patch({ maxDuration: Math.max(value, intro.minDuration) }, "intro:max")}
              format={(value) => `${(value / 1000).toFixed(1)}s`}
            />
          </Field>

          <Field label="Show">
            <Select
              value={intro.show}
              options={SHOW_OPTIONS}
              onChange={(value) => patch({ show: value }, "intro:show")}
            />
          </Field>

          <div className="space-y-2">
            <Toggle
              checked={intro.waitForAssets}
              label="Wait for images/fonts (max 2s)"
              onChange={(checked) => patch({ waitForAssets: checked }, "intro:assets")}
            />
            <Toggle
              checked={intro.skippable}
              label="Skippable (click, scroll, Esc)"
              onChange={(checked) => patch({ skippable: checked }, "intro:skippable")}
            />
          </div>

          {intro.preset === "gate" ? (
            <Field label="Button label">
              <TextInput
                value={intro.gate?.label ?? ""}
                maxLength={24}
                placeholder="Enter"
                onChange={(event) => patch({ gate: { label: event.target.value } }, "intro:gate")}
              />
            </Field>
          ) : null}

          <p className="rounded-lg border border-line bg-card/60 p-3 text-[11px] leading-relaxed text-fg-faint">
            Safety net: with JavaScript off or reduced-motion enabled the intro is
            skipped entirely, a hard timeout reveals the page no matter what, and
            the real content is always rendered underneath for search engines.
          </p>
          <p className="text-[10px] text-fg-faint">
            Previewing as <span className="font-mono">{docName || "your name"}</span>
          </p>
        </>
      ) : null}
    </div>
  );
}
