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

  return (
    <div className="flex h-dvh flex-col bg-surface">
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
        <div className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-xl border border-ink-700 bg-ink-900 px-4 py-2.5 shadow-2xl">
          <span className="text-xs text-neutral-300">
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
            className="rounded-md border border-ink-700 px-3 py-1.5 text-xs text-neutral-300 transition hover:border-neutral-500"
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
      <div className="w-full max-w-md rounded-2xl border border-ink-700 bg-ink-900 p-6">
        <h2 className="text-lg font-semibold">Changed in another tab</h2>
        <p className="mt-2 text-sm text-neutral-400">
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
            className="rounded-lg border border-ink-700 px-4 py-2.5 text-sm text-neutral-200 transition hover:border-neutral-500"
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
        store.selectSection(null);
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
