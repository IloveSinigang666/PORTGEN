"use client";

import { useEffect, useRef } from "react";
import { Document, initEffects, initMotion } from "@pf/renderer";
import { DEVICE_WIDTHS, useEditorStore } from "@/lib/store/editor";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Switch } from "@/components/ui/Switch";

/**
 * The canvas renders the REAL renderer — there is no editor-side mock (plan
 * §11.1). Selection works off `data-pf-section-id` emitted by the renderer.
 */
export function Canvas() {
  const doc = useEditorStore((state) => state.doc);
  const device = useEditorStore((state) => state.device);
  const canvasMode = useEditorStore((state) => state.canvasMode);
  const selectedId = useEditorStore((state) => state.selectedSectionId);
  const selectSection = useEditorStore((state) => state.selectSection);
  const setCanvasMode = useEditorStore((state) => state.setCanvasMode);
  const introReplayKey = useEditorStore((state) => state.introReplayKey);
  const presentMode = useEditorStore((state) => state.presentMode);

  const scrollRef = useRef<HTMLDivElement>(null);

  // Replay entrance motion only when the document's *structure* changes, not
  // on every keystroke (plan §11.6). introReplayKey remounts the preview DOM
  // (fresh nodes carry no pfInit markers), so the runtime MUST re-bind after
  // a replay — otherwise the intro never starts and animations stay dead.
  const structure = JSON.stringify(
    doc.sections.map((section) => [section.id, section.type, section.layout, section.motions]),
  );
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    // Elements that never activated (still below the fold) lost their
    // observers when the previous run cleaned up — clear their marker so
    // initMotion re-binds them. Activated elements keep their final state.
    container
      .querySelectorAll<HTMLElement>("[data-pf-motion][data-pf-init='1']")
      .forEach((el) => {
        if (el.dataset.pfActive !== "1") delete el.dataset.pfInit;
      });
    return initMotion(container);
  }, [structure, introReplayKey]);

  // Effects bind separately: re-running initMotion on an FX tweak would skip
  // already-marked elements (pfInit=1) and permanently drop their scroll
  // observers. effectsJson avoids tearing down WebGL on unrelated keystrokes.
  const effectsJson = JSON.stringify(doc.effects);
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    return initEffects(container, doc.effects);
  }, [effectsJson, introReplayKey]);

  // Selection outline lives in the DOM (the renderer owns those elements).
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    container.querySelectorAll(".pf-editor-selected").forEach((el) => {
      el.classList.remove("pf-editor-selected");
    });
    if (!selectedId) return;
    const el = container.querySelector(`[data-pf-section-id="${selectedId}"]`);
    el?.classList.add("pf-editor-selected");
  }, [selectedId, doc]);

  function handleClickCapture(event: React.MouseEvent<HTMLDivElement>) {
    if (canvasMode === "interact") return;
    const target = event.target as HTMLElement;
    if (target.closest("a, button")) event.preventDefault();
    const sectionEl = target.closest("[data-pf-section-id]");
    selectSection(sectionEl?.getAttribute("data-pf-section-id") ?? null);
  }

  const width = DEVICE_WIDTHS[device];
  // zoom (not transform) so the preview's LAYOUT width/height shrink too —
  // transform-scaling left the inner element at full layout size, which broke
  // centering and left dead space inside the frame.
  const zoom = device === "desktop" ? 0.62 : 1;

  if (presentMode) {
    return (
      <div className="flex min-w-0 flex-1 flex-col bg-surface">
        <div
          ref={scrollRef}
          className="pf-editor-scroll flex-1 overflow-y-auto"
        >
          <Document key={`preview-${introReplayKey}`} doc={doc} mode="preview" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-1 flex-col bg-surface">
      <div className="flex items-center justify-between gap-2 border-b border-line bg-panel px-3 py-2">
        <div className="flex items-center gap-2.5">
          <SegmentedControl
            ariaLabel="Preview device"
            value={device}
            onChange={(next) => useEditorStore.getState().setDevice(next)}
            options={[
              { value: "desktop", label: "Desktop", hint: "1440px" },
              { value: "tablet", label: "Tablet", hint: "834px" },
              { value: "mobile", label: "Mobile", hint: "390px" },
            ]}
          />
          <span className="rounded-md bg-card px-2 py-1 font-mono text-[11px] text-fg-faint tabular-nums">
            {width}px
          </span>
        </div>

        <label className="flex items-center gap-2 text-xs text-fg-muted">
          <Switch
            checked={canvasMode === "interact"}
            onChange={(checked) => setCanvasMode(checked ? "interact" : "edit")}
            label="Interact mode (test links and hover)"
          />
          Interact
        </label>
      </div>

      <div
        ref={scrollRef}
        onClickCapture={handleClickCapture}
        className={`pf-editor-scroll flex flex-1 justify-center overflow-y-auto p-6 ${canvasMode}`}
      >
        <div className="h-fit w-fit overflow-hidden rounded-2xl border border-line shadow-2xl">
          {/* browser-style chrome strip */}
          <div className="flex items-center gap-2 border-b border-line bg-panel px-3 py-2">
            <span className="flex gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
            </span>
            <span
              aria-hidden="true"
              className="ml-1 flex-1 truncate rounded-md bg-card px-2.5 py-1 text-[11px] text-fg-faint"
            >
              {useEditorStore.getState().title || "portfolio"} — preview
            </span>
          </div>
          <div className="bg-black" style={{ width, zoom }}>
            <Document key={`preview-${introReplayKey}`} doc={doc} mode="preview" />
          </div>
        </div>
      </div>
    </div>
  );
}
