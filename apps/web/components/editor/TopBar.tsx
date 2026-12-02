"use client";

import Link from "next/link";
import { useState } from "react";
import { useEditorStore } from "@/lib/store/editor";
import { flushSave } from "@/lib/autosave";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { ExportDialog } from "./ExportDialog";

const SAVE_LABELS: Record<string, string> = {
  idle: "Unsaved changes",
  saving: "Saving…",
  saved: "Saved",
  error: "Save failed — retrying on next edit",
  conflict: "Changed elsewhere",
};

export function TopBar() {
  const title = useEditorStore((state) => state.title);
  const setTitle = useEditorStore((state) => state.setTitle);
  const saveState = useEditorStore((state) => state.saveState);
  const undo = useEditorStore((state) => state.undo);
  const redo = useEditorStore((state) => state.redo);
  const history = useEditorStore((state) => state.history);
  const [exportOpen, setExportOpen] = useState(false);

  return (
    <header className="flex items-center gap-3 border-b border-ink-700 bg-ink-900 px-4 py-2.5">
      <Link
        href="/dashboard"
        onClick={(event) => {
          void flushSave();
          if (useEditorStore.getState().dirty && !window.confirm("Leave before saving? Unsaved changes stay in a local draft.")) {
            event.preventDefault();
          }
        }}
        className="text-sm text-neutral-400 transition hover:text-neutral-200"
      >
        ←
      </Link>

      <input
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        onBlur={() => void flushSave()}
        aria-label="Portfolio name"
        className="w-56 rounded-md border border-transparent bg-transparent px-2 py-1 text-sm font-medium text-neutral-100 outline-none transition hover:border-ink-700 focus:border-brand-500"
      />

      <span
        role="status"
        className={`rounded-full px-2.5 py-1 text-[11px] ${
          saveState === "saved"
            ? "bg-emerald-500/10 text-emerald-400"
            : saveState === "conflict" || saveState === "error"
              ? "bg-red-500/10 text-red-400"
              : "bg-ink-700 text-neutral-400"
        }`}
      >
        {SAVE_LABELS[saveState] ?? saveState}
      </span>

      <div className="ml-auto flex items-center gap-1">
        <button
          type="button"
          onClick={undo}
          disabled={history.past.length === 0}
          title="Undo (Ctrl+Z)"
          aria-label="Undo"
          className="h-8 w-8 rounded-md border border-ink-700 text-sm text-neutral-300 transition hover:border-neutral-500 disabled:opacity-30"
        >
          ↶
        </button>
        <button
          type="button"
          onClick={redo}
          disabled={history.future.length === 0}
          title="Redo (Ctrl+Shift+Z)"
          aria-label="Redo"
          className="h-8 w-8 rounded-md border border-ink-700 text-sm text-neutral-300 transition hover:border-neutral-500 disabled:opacity-30"
        >
          ↷
        </button>
        <button
          type="button"
          onClick={() => void flushSave()}
          title="Save now (Ctrl+S)"
          className="rounded-md border border-ink-700 px-3.5 py-1.5 text-xs font-medium text-neutral-200 transition hover:border-neutral-500"
        >
          Save
        </button>
        <button
          type="button"
          onClick={() => setExportOpen(true)}
          title="Export (Ctrl+E)"
          className="ml-1 rounded-md bg-brand-500 px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-brand-600"
        >
          Export
        </button>
        <span className="ml-1">
          <ThemeToggle />
        </span>
      </div>

      {exportOpen ? <ExportDialog onClose={() => setExportOpen(false)} /> : null}
    </header>
  );
}
