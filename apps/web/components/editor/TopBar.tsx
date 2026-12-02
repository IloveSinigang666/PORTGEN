"use client";

import Link from "next/link";
import { useState } from "react";
import { useEditorStore } from "@/lib/store/editor";
import { flushSave } from "@/lib/autosave";
import { IconButton } from "@/components/ui/IconButton";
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
  const portfolioId = useEditorStore((state) => state.portfolioId);
  const setPresentMode = useEditorStore((state) => state.setPresentMode);
  const [exportOpen, setExportOpen] = useState(false);

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-line bg-panel px-4">
      <Link
        href="/dashboard"
        onClick={(event) => {
          void flushSave();
          if (useEditorStore.getState().dirty && !window.confirm("Leave before saving? Unsaved changes stay in a local draft.")) {
            event.preventDefault();
          }
        }}
        aria-label="Back to dashboard"
        title="Back to dashboard"
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-fg-muted transition hover:bg-card-hover hover:text-fg"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </Link>

      <input
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        onBlur={() => void flushSave()}
        aria-label="Portfolio name"
        className="w-56 rounded-lg border border-transparent bg-transparent px-2 py-1.5 text-sm font-semibold text-fg outline-none transition hover:border-line focus:border-brand-500"
      />

      <span
        role="status"
        className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
          saveState === "saved"
            ? "bg-emerald-500/10 text-emerald-400"
            : saveState === "conflict" || saveState === "error"
              ? "bg-red-500/10 text-red-400"
              : "bg-accent-soft text-fg-muted"
        }`}
      >
        {SAVE_LABELS[saveState] ?? saveState}
      </span>

      <div className="ml-auto flex items-center gap-1.5">
        <IconButton label="Undo (Ctrl+Z)" onClick={undo} disabled={history.past.length === 0}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 14L4 9l5-5" />
            <path d="M4 9h10a6 6 0 0 1 0 12h-3" />
          </svg>
        </IconButton>
        <IconButton label="Redo (Ctrl+Shift+Z)" onClick={redo} disabled={history.future.length === 0}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 14l5-5-5-5" />
            <path d="M20 9H10a6 6 0 0 0 0 12h3" />
          </svg>
        </IconButton>
        <ThemeToggle />
        <IconButton label="Present full screen (preview fills the window)" onClick={() => setPresentMode(true)}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="4" width="18" height="13" rx="2" />
            <path d="M8 21h8M12 17v4" />
          </svg>
        </IconButton>
        <a
          href={`/preview/${portfolioId}`}
          target="_blank"
          rel="noreferrer"
          aria-label="Open preview in a new tab"
          title="Open preview in a new tab"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line text-fg-muted transition hover:border-line-strong hover:bg-card-hover hover:text-fg"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
          </svg>
        </a>
        <button
          type="button"
          onClick={() => void flushSave()}
          title="Save now (Ctrl+S)"
          className="ml-1 h-9 rounded-lg border border-line px-4 text-[13px] font-medium text-fg transition hover:border-line-strong hover:bg-card-hover"
        >
          Save
        </button>
        <button
          type="button"
          onClick={() => setExportOpen(true)}
          title="Export (Ctrl+E)"
          className="ml-1 h-9 rounded-lg bg-brand-500 px-4 text-[13px] font-semibold text-white shadow-sm transition hover:bg-brand-600"
        >
          Export
        </button>
      </div>

      {exportOpen ? <ExportDialog onClose={() => setExportOpen(false)} /> : null}
    </header>
  );
}
