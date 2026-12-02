"use client";

import { useEffect, useRef } from "react";
import { Document, initMotion } from "@pf/renderer";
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
  // on every keystroke (plan §11.6).
  const structure = JSON.stringify(
    doc.sections.map((section) => [section.id, section.type, section.layout, section.motions]),
  );
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    const cleanup = initMotion(container);
    return cleanup;
  }, [structure]);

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
