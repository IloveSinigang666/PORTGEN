"use client";

import { useEffect, useRef } from "react";
import { TEMPLATES, type TemplateSummary } from "@pf/templates";
import { EmptyState } from "@/components/ui/EmptyState";

/**
 * Canva-style template gallery (Phase 5): large visual cards replace the old
 * dropdown. Thumbnails are hand-built CSS mocks of each template's hero —
 * instant to render, no document instantiation needed.
 */

interface ThumbSpec {
  bg: string;
  fg: string;
  accent: string;
  muted: string;
  kind: "clean" | "serif" | "round";
}

const THUMBS: Record<string, ThumbSpec> = {
  minimal: { bg: "#fafaf9", fg: "#1c1917", accent: "#1c1917", muted: "#a8a29e", kind: "clean" },
  editorial: { bg: "#0f0e13", fg: "#f5f1e8", accent: "#c8a96a", muted: "#57534e", kind: "serif" },
  playful: { bg: "#ecfeff", fg: "#164e63", accent: "#06b6d4", muted: "#94a3b8", kind: "round" },
};

export function TemplateThumb({ id, className }: { id: string; className?: string }) {
  const spec = THUMBS[id] ?? THUMBS.minimal!;
  const round = spec.kind === "round";
  return (
    <span
      aria-hidden="true"
      className={`block overflow-hidden ${className ?? ""}`}
      style={{ background: spec.bg }}
    >
      {/* nav */}
      <span className="flex items-center justify-between px-3 pt-2.5">
        <span className="h-1.5 w-8 rounded-full" style={{ background: spec.accent }} />
        <span className="flex gap-1">
          <span className="h-1 w-4 rounded-full" style={{ background: spec.muted }} />
          <span className="h-1 w-4 rounded-full" style={{ background: spec.muted }} />
        </span>
      </span>
      {/* hero */}
      <span className="block px-3 pt-3">
        <span
          className={`block font-bold leading-tight ${spec.kind === "serif" ? "font-serif italic" : ""}`}
          style={{ color: spec.fg, fontSize: "13px" }}
        >
          {spec.kind === "serif" ? "Elena Márquez" : spec.kind === "round" ? "Jo Park ✦" : "Ada Okafor"}
        </span>
        <span className="mt-1 block h-1 w-4/5 rounded-full" style={{ background: spec.muted }} />
        <span className="mt-0.5 block h-1 w-3/5 rounded-full" style={{ background: spec.muted }} />
      </span>
      {/* blocks row */}
      <span className="mt-2.5 flex gap-1.5 px-3 pb-3">
        <span
          className={`h-6 flex-1 ${round ? "rounded-full" : "rounded-sm"}`}
          style={{ background: spec.accent, opacity: 0.85 }}
        />
        <span
          className={`h-6 w-8 ${round ? "rounded-full" : "rounded-sm border"}`}
          style={round ? { background: spec.muted, opacity: 0.5 } : { borderColor: spec.muted }}
        />
      </span>
    </span>
  );
}

export function TemplateGallery({
  open,
  onClose,
  onSelect,
  busyId,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (template: TemplateSummary) => void;
  busyId: string | null;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Choose a starting template"
    >
      <div
        className="w-full max-w-3xl rounded-2xl border border-line bg-panel p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-fg">Start a new portfolio</h2>
            <p className="mt-0.5 text-[13px] text-fg-muted">
              Pick a starting point — everything stays editable.
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            aria-label="Close gallery"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line text-fg-muted transition hover:bg-card-hover hover:text-fg"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        {TEMPLATES.length === 0 ? (
          <EmptyState title="No templates available" hint="Something went wrong loading the template registry." />
        ) : (
          <div className="grid gap-4 sm:grid-cols-3">
            {TEMPLATES.map((template) => (
              <button
                key={template.id}
                type="button"
                disabled={busyId !== null}
                onClick={() => onSelect(template)}
                className={`group overflow-hidden rounded-xl border text-left transition ${
                  busyId === template.id
                    ? "border-brand-500"
                    : "border-line hover:border-brand-500 hover:shadow-lg disabled:opacity-60"
                }`}
              >
                <TemplateThumb id={template.id} className="border-b border-line" />
                <span className="block p-3">
                  <span className="block text-[13px] font-semibold text-fg">
                    {busyId === template.id ? "Creating…" : template.name}
                  </span>
                  <span className="mt-0.5 block text-xs leading-snug text-fg-muted">
                    {template.description}
                  </span>
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
