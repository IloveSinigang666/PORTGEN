"use client";

import { useEffect, useRef } from "react";
import { Document, initEffects, initMotion } from "@pf/renderer";
import { DEVICE_WIDTHS, useEditorStore } from "@/lib/store/editor";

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

  return (
    <div className="flex min-w-0 flex-1 flex-col bg-ink-950">
      <div className="flex items-center justify-between gap-2 border-b border-ink-700 px-3 py-1.5">
        <div className="flex gap-1">
          {(["desktop", "tablet", "mobile"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => useEditorStore.getState().setDevice(option)}
              className={`rounded-md px-2.5 py-1 text-xs capitalize transition ${
                device === option
                  ? "bg-brand-500/15 text-brand-400"
                  : "text-neutral-500 hover:text-neutral-300"
              }`}
            >
              {option}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setCanvasMode(canvasMode === "edit" ? "interact" : "edit")}
          className="rounded-md border border-ink-700 px-2.5 py-1 text-xs text-neutral-400 transition hover:border-neutral-500 hover:text-neutral-200"
        >
          {canvasMode === "edit" ? "Interact (test links & hover)" : "Back to editing"}
        </button>
      </div>

      <div
        ref={scrollRef}
        onClickCapture={handleClickCapture}
        className={`pf-editor-scroll flex flex-1 justify-center overflow-y-auto p-6 ${canvasMode}`}
      >
        <div
          className="h-fit overflow-hidden rounded-xl border border-ink-700 bg-black shadow-2xl"
          style={{
            width,
            zoom,
          }}
        >
          <Document key={`preview-${introReplayKey}`} doc={doc} mode="preview" />
        </div>
      </div>
    </div>
  );
}
