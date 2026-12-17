"use client";

import { useEffect, useRef } from "react";
import type { PosterSection } from "@pf/schema";
import { Document, initEffects, initMotion } from "@pf/renderer";
import { DEVICE_WIDTHS, useEditorStore } from "@/lib/store/editor";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Switch } from "@/components/ui/Switch";

interface SlotDragState {
  slot: string;
  startX: number;
  startY: number;
  baseX: number;
  baseY: number;
  em: number;
}

interface ElementDragState {
  mode: "move" | "resize";
  elId: string;
  sectionId: string;
  startX: number;
  startY: number;
  rect: DOMRect;
  base: { x: number; y: number; w: number; h: number };
}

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
  const selectedSlot = useEditorStore((state) => state.selectedSlot);
  const selectSlot = useEditorStore((state) => state.selectSlot);
  const selectedElement = useEditorStore((state) => state.selectedElement);
  const selectElement = useEditorStore((state) => state.selectElement);

  const scrollRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<SlotDragState | ElementDragState | null>(null);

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
    return initMotion(container, { ignoreIntroSession: true });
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
    container.querySelectorAll(".pf-editor-slot-selected").forEach((el) => {
      el.classList.remove("pf-editor-slot-selected");
    });
    container.querySelectorAll(".pf-editor-el-selected").forEach((el) => {
      el.classList.remove("pf-editor-el-selected");
    });
    if (!selectedId) return;
    const el = container.querySelector(`[data-pf-section-id="${selectedId}"]`);
    el?.classList.add("pf-editor-selected");
    if (selectedSlot) {
      const slotEl = container.querySelector(
        `[data-pf-section-id="${selectedId}"] [data-pf-slot="${selectedSlot}"], [data-pf-section-id="${selectedId}"][data-pf-slot="${selectedSlot}"]`,
      );
      slotEl?.classList.add("pf-editor-slot-selected");
    }
    if (selectedElement) {
      const elEl = container.querySelector(
        `[data-pf-section-id="${selectedId}"] [data-pf-el-id="${selectedElement}"]`,
      );
      elEl?.classList.add("pf-editor-el-selected");
    }
  }, [selectedId, selectedSlot, selectedElement, doc]);

  function posterElementFromStore(sectionId: string | null, elId: string | null) {
    if (!sectionId || !elId) return null;
    const state = useEditorStore.getState();
    const section = state.doc.sections.find((entry) => entry.id === sectionId);
    if (section?.type !== "poster") return null;
    return section.content.elements.find((entry) => entry.id === elId) ?? null;
  }

  // Slot nudge drag (plan §7.8): pointer-drag the selected slot; deltas are
  // converted to em against the element's own font size and clamped ±6.
  // Poster element drag/resize (plan §7.9) dispatches from the same handler.
  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (canvasMode === "interact") return;
    const target = event.target as HTMLElement;

    // ---- poster element resize handle ----
    const handle = target.closest<HTMLElement>(".pf-poster-el__handle");
    if (handle && selectedElement && selectedId) {
      const elDiv = handle.closest<HTMLElement>(`[data-pf-el-id="${selectedElement}"]`);
      const canvasDiv = elDiv?.closest<HTMLElement>(".pf-poster__canvas");
      const element = posterElementFromStore(selectedId, selectedElement);
      if (elDiv && canvasDiv && element) {
        dragRef.current = {
          mode: "resize",
          elId: selectedElement,
          sectionId: selectedId,
          startX: event.clientX,
          startY: event.clientY,
          rect: canvasDiv.getBoundingClientRect(),
          base: { x: element.x, y: element.y, w: element.w, h: element.h },
        };
        target.setPointerCapture(event.pointerId);
        event.preventDefault();
        event.stopPropagation();
        return;
      }
    }

    // ---- poster element move ----
    const elDiv = target.closest<HTMLElement>("[data-pf-el-id]");
    const elId = selectedElement;
    if (elDiv && elId && elId === elDiv.getAttribute("data-pf-el-id") && selectedId) {
      const canvasDiv = elDiv.closest<HTMLElement>(".pf-poster__canvas");
      const element = posterElementFromStore(selectedId, elId);
      if (canvasDiv && element) {
        dragRef.current = {
          mode: "move",
          elId,
          sectionId: selectedId,
          startX: event.clientX,
          startY: event.clientY,
          rect: canvasDiv.getBoundingClientRect(),
          base: { x: element.x, y: element.y, w: element.w, h: element.h },
        };
        target.setPointerCapture(event.pointerId);
        event.preventDefault();
        return;
      }
    }

    // ---- flow slot nudge ----
    if (selectedSlot && selectedId) {
      const el = target.closest<HTMLElement>(`[data-pf-slot="${selectedSlot}"]`);
      if (!el || !el.closest(`[data-pf-section-id="${selectedId}"]`)) return;
      const state = useEditorStore.getState();
      const section = state.doc.sections.find((entry) => entry.id === selectedId);
      const offset = section?.slotOffsets?.[selectedSlot];
      const em = Number.parseFloat(window.getComputedStyle(el).fontSize) || 16;
      dragRef.current = {
        slot: selectedSlot,
        startX: event.clientX,
        startY: event.clientY,
        baseX: offset?.x ?? 0,
        baseY: offset?.y ?? 0,
        em,
      };
      target.setPointerCapture(event.pointerId);
      event.preventDefault();
    }
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag) return;

    if ("slot" in drag) {
      const clamp = (v: number) => Math.max(-6, Math.min(6, Math.round(v * 100) / 100));
      const x = clamp(drag.baseX + (event.clientX - drag.startX) / drag.em);
      const y = clamp(drag.baseY + (event.clientY - drag.startY) / drag.em);
      useEditorStore.getState().patchSection(
        selectedId!,
        (draft) => {
          draft.slotOffsets = {
            ...draft.slotOffsets,
            [drag.slot]: { x, y },
          };
        },
        "slot-nudge",
      );
      return;
    }

    const dxPct = ((event.clientX - drag.startX) / drag.rect.width) * 100;
    const dyPct = ((event.clientY - drag.startY) / drag.rect.height) * 100;
    const clampPct = (v: number, lo: number, hi: number) =>
      Math.max(lo, Math.min(hi, Math.round(v * 10) / 10));

    useEditorStore.getState().patchSection(
      drag.sectionId,
      (draft) => {
        const poster = draft as PosterSection;
        const el = poster.content.elements.find((entry) => entry.id === drag.elId);
        if (!el) return;
        if (drag.mode === "move") {
          el.x = clampPct(drag.base.x + dxPct, -20, 100);
          el.y = clampPct(drag.base.y + dyPct, -20, 100);
        } else {
          el.w = clampPct(drag.base.w + dxPct, 2, 120);
          el.h = clampPct(drag.base.h + dyPct, 2, 120);
        }
      },
      drag.mode === "move" ? "poster-el-move" : "poster-el-resize",
    );
  }

  function onPointerUp() {
    dragRef.current = null;
  }


  function handleClickCapture(event: React.MouseEvent<HTMLDivElement>) {
    if (canvasMode === "interact") return;
    const target = event.target as HTMLElement;
    if (target.closest("a, button")) event.preventDefault();
    const sectionEl = target.closest("[data-pf-section-id]");
    const sectionId = sectionEl?.getAttribute("data-pf-section-id") ?? null;

    // Element-level selection (plan §7.8/§7.9): a second click inside the
    // already selected section grabs the element under the cursor.
    if (sectionId && sectionId === selectedId) {
      const elDiv = target.closest("[data-pf-el-id]");
      if (elDiv) {
        selectElement(elDiv.getAttribute("data-pf-el-id"));
        selectSlot(null);
        return;
      }
      selectElement(null);
      const slotEl = target.closest("[data-pf-slot]");
      const slot = slotEl?.getAttribute("data-pf-slot") ?? null;
      selectSlot(slot);
      if (slot) selectSection(sectionId);
      return;
    }

    selectSection(sectionId);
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
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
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
              {useEditorStore.getState().title || "portfolio"} (preview)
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
