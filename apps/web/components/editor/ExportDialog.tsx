"use client";

import { useState } from "react";
import { useEditorStore } from "@/lib/store/editor";

interface ExportResponse {
  html?: string;
  zipBase64?: string;
  fileCount?: number;
  sizeBytes: number;
  summary: string;
  warnings: { level: "info" | "warn"; message: string }[];
}

type Target = "html" | "react";

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function ExportDialog({ onClose }: { onClose: () => void }) {
  const doc = useEditorStore((state) => state.doc);
  const title = useEditorStore((state) => state.title);
  const [target, setTarget] = useState<Target>("html");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ExportResponse | null>(null);

  async function run(kind: Target): Promise<void> {
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const response = await fetch(`/api/export/${kind}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(doc),
      });
      const payload = (await response.json()) as ExportResponse & { error?: string };
      if (!response.ok) {
        setError(payload.error ?? "Export failed");
        return;
      }
      setResult(payload);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Export failed");
    } finally {
      setBusy(false);
    }
  }

  function save(kind: Target): void {
    if (!result) return;
    const slug =
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "portfolio";
    if (kind === "html" && result.html) {
      downloadBlob(new Blob([result.html], { type: "text/html" }), `${slug}.html`);
    }
    if (kind === "react" && result.zipBase64) {
      const bytes = Uint8Array.from(atob(result.zipBase64), (char) => char.charCodeAt(0));
      downloadBlob(new Blob([bytes], { type: "application/zip" }), `${slug}-react.zip`);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Export portfolio"
      className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border border-ink-700 bg-ink-900 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">Get your code</h2>
            <p className="mt-1 text-sm text-neutral-400">
              Everything is inlined — download, upload anywhere, done.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-md border border-ink-700 px-2 py-1 text-sm text-neutral-400 transition hover:text-neutral-200"
          >
            ×
          </button>
        </div>

        <div className="mt-4 flex gap-1 rounded-lg border border-ink-700 p-1">
          {(["html", "react"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => {
                setTarget(option);
                setResult(null);
              }}
              className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                target === option ? "bg-brand-500/15 text-brand-400" : "text-neutral-400 hover:text-neutral-200"
              }`}
            >
              {option === "html" ? "Single HTML file" : "Vite + React project"}
            </button>
          ))}
        </div>

        <p className="mt-3 text-xs leading-relaxed text-neutral-500">
          {target === "html"
            ? "One self-contained index.html with the stylesheet, theme tokens and runtime inlined. Host it anywhere — Netlify drop, GitHub Pages, a USB stick."
            : "A full Vite + React + TypeScript project with the renderer source and your document as JSON. Edit it in code; deploy the build output."}
        </p>

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => void run(target)}
            className="flex-1 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-60"
          >
            {busy ? "Building…" : target === "html" ? "Build HTML" : "Build project"}
          </button>
          {result ? (
            <button
              type="button"
              onClick={() => save(target)}
              className="flex-1 rounded-lg border border-brand-500 px-4 py-2.5 text-sm font-medium text-brand-400 transition hover:bg-brand-500/10"
            >
              Download {target === "html" ? "index.html" : ".zip"}
            </button>
          ) : null}
        </div>

        {error ? (
          <p role="alert" className="mt-3 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
            {error}
          </p>
        ) : null}

        {result ? (
          <div className="mt-4 space-y-2">
            <p className="text-xs text-neutral-400">
              {result.summary}
              {result.fileCount ? ` · ${result.fileCount} files` : ""}
            </p>
            {result.warnings.map((warning) => (
              <p
                key={warning.message}
                className={`rounded-lg border p-2.5 text-xs ${
                  warning.level === "warn"
                    ? "border-amber-500/40 bg-amber-500/10 text-amber-300"
                    : "border-ink-700 bg-ink-900 text-neutral-400"
                }`}
              >
                {warning.level === "warn" ? "⚠ " : "ℹ "}
                {warning.message}
              </p>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
