"use client";

import { useEffect, useState } from "react";
import { migrateDocument, type PortfolioDocument } from "@pf/schema";
import { flushSave, forceSave, mirrorDiffers, readMirror, reloadServerVersion, clearMirror, useAutosave } from "@/lib/autosave";
import { useEditorStore } from "@/lib/store/editor";
import { Canvas } from "./Canvas";
import { Inspector } from "./Inspector";
import { SectionList } from "./SectionList";
import { TopBar } from "./TopBar";

export interface EditorShellProps {
  portfolioId: string;
  title: string;
  serverVersion: number;
  initialDoc: PortfolioDocument;
}

let initializedFor: string | null = null;

export function EditorShell({ portfolioId, title, serverVersion, initialDoc }: EditorShellProps) {
  // Idempotent store bootstrap during first render — avoids a stub flash
  // that a useEffect-based init would cause.
  if (initializedFor !== portfolioId) {
    useEditorStore.getState().init({ portfolioId, title, doc: initialDoc, serverVersion });
    initializedFor = portfolioId;
  }

  const [mirrorAvailable, setMirrorAvailable] = useState(() =>
    mirrorDiffers(portfolioId, initialDoc),
  );

  useAutosave(portfolioId);
  useKeyboardShortcuts();
  useFlushOnLeave();

  const saveState = useEditorStore((state) => state.saveState);
  const doc = useEditorStore((state) => state.doc);
  const presentMode = useEditorStore((state) => state.presentMode);

  if (presentMode) {
    return (
      <div className="relative flex h-dvh flex-col overflow-hidden bg-surface">
        <Canvas />
        <button
          type="button"
          onClick={() => useEditorStore.getState().setPresentMode(false)}
          title="Exit present mode (Esc)"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full border border-line bg-panel/90 px-4 py-2 text-xs font-medium text-fg shadow-lg backdrop-blur transition hover:bg-card-hover"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
          Exit — Esc
        </button>
        {saveState === "conflict" ? <ConflictModal key={doc.sections.length} /> : null}
      </div>
    );
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-surface">
      <TopBar />

      {/* The three-pane editor targets desktop; small screens get a pointer
          to the hosted previews instead of a cramped layout (Phase F). */}
      <div className="hidden min-h-0 flex-1 lg:flex">
        <SectionList />
        <Canvas />
        <Inspector />
      </div>
      <div className="flex flex-1 items-center justify-center p-8 text-center lg:hidden">
        <div className="max-w-sm">
          <span
            aria-hidden="true"
            className="mx-auto mb-4 block h-14 w-14 rounded-2xl bg-accent-soft"
          />
          <p className="text-lg font-medium text-fg">The editor needs more room</p>
          <p className="mt-2 text-sm text-fg-muted">
            Open Portfolio Generator on a screen at least 1024px wide to edit.
            Published portfolios look great on any size.
          </p>
        </div>
      </div>

      {mirrorAvailable ? (
        <div className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-xl border border-line bg-panel px-4 py-2.5 shadow-2xl">
          <span className="text-xs text-fg-muted">
            A newer local draft from a previous session was found.
          </span>
          <button
            type="button"
            onClick={() => {
              const mirror = readMirror(portfolioId);
              if (mirror) {
                useEditorStore.getState().replaceDocument(migrateDocument(mirror.doc));
              }
              setMirrorAvailable(false);
            }}
            className="rounded-md bg-brand-500 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-brand-600"
          >
            Restore draft
          </button>
          <button
            type="button"
            onClick={() => {
              clearMirror(portfolioId);
              setMirrorAvailable(false);
            }}
            className="rounded-md border border-line px-3 py-1.5 text-xs text-fg-muted transition hover:border-line-strong"
          >
            Discard
          </button>
        </div>
      ) : null}

      {saveState === "conflict" ? (
        <ConflictModal key={doc.sections.length} />
      ) : null}
    </div>
  );
}

function ConflictModal() {
  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-label="Portfolio changed elsewhere"
      className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4"
    >
      <div className="w-full max-w-md rounded-2xl border border-line bg-panel p-6">
        <h2 className="text-lg font-semibold">Changed in another tab</h2>
        <p className="mt-2 text-sm text-fg-muted">
          This portfolio was saved elsewhere before your latest change could be
          written. Choose which version to keep — the losing version can still be
          recovered via undo in its tab.
        </p>
        <div className="mt-5 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => void forceSave()}
            className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            Keep my version (overwrite)
          </button>
          <button
            type="button"
            onClick={() => void reloadServerVersion()}
            className="rounded-lg border border-line px-4 py-2.5 text-sm text-fg transition hover:border-line-strong"
          >
            Load the other version
          </button>
        </div>
      </div>
    </div>
  );
}

function useKeyboardShortcuts() {
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const store = useEditorStore.getState();
      const target = event.target as HTMLElement | null;
      const typing =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT" ||
        target?.isContentEditable === true;

      const mod = event.ctrlKey || event.metaKey;

      if (mod && event.key.toLowerCase() === "z") {
        event.preventDefault();
        if (event.shiftKey) store.redo();
        else store.undo();
        return;
      }
      if (mod && event.key.toLowerCase() === "y") {
        event.preventDefault();
        store.redo();
        return;
      }
      if (mod && event.key.toLowerCase() === "s") {
        event.preventDefault();
        void flushSave();
        return;
      }
      if (event.key === "Escape") {
        if (store.presentMode) {
          store.setPresentMode(false);
          return;
        }
        if (store.selectedSlot) {
          store.selectSlot(null);
          return;
        }
        store.selectSection(null);
        return;
      }

      // Slot nudging (plan §7.8): arrows move the selected element in em.
      if (store.selectedSlot && !typing && event.key.startsWith("Arrow")) {
        const step = event.shiftKey ? 1 : 0.25;
        const dx = event.key === "ArrowLeft" ? -step : event.key === "ArrowRight" ? step : 0;
        const dy = event.key === "ArrowUp" ? -step : event.key === "ArrowDown" ? step : 0;
        if (dx === 0 && dy === 0) return;
        event.preventDefault();
        const section = store.doc.sections.find((entry) => entry.id === store.selectedSectionId);
        if (!section) return;
        const slot = store.selectedSlot;
        const current = section.slotOffsets?.[slot];
        const clamp = (v: number) => Math.max(-6, Math.min(6, Math.round(v * 100) / 100));
        store.patchSection(
          section.id,
          (draft) => {
            draft.slotOffsets = {
              ...draft.slotOffsets,
              [slot]: {
                x: clamp((current?.x ?? 0) + dx),
                y: clamp((current?.y ?? 0) + dy),
              },
            };
          },
          "slot-nudge",
        );
        return;
      }
      if (!typing && event.key === "Delete" && store.selectedSectionId) {
        const section = store.doc.sections.find((entry) => entry.id === store.selectedSectionId);
        if (section && window.confirm(`Delete the ${section.type} section? You can undo this.`)) {
          store.removeSection(store.selectedSectionId);
        }
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}

function useFlushOnLeave() {
  useEffect(() => {
    function onBeforeUnload(event: BeforeUnloadEvent) {
      if (!useEditorStore.getState().dirty) return;
      event.preventDefault();
      event.returnValue = "";
    }
    function onVisibility() {
      if (document.visibilityState === "hidden") void flushSave();
    }

    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("visibilitychange", onVisibility);
      void flushSave();
    };
  }, []);
}
