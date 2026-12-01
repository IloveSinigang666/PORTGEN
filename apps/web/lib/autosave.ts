"use client";

import { migrateDocument, type PortfolioDocument } from "@pf/schema";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { useEditorStore } from "@/lib/store/editor";

/**
 * Autosave (plan §11.4): 1200 ms debounce, optimistic concurrency on
 * `version`, and a localStorage mirror written on every keystroke so a crash
 * never loses more than a keystroke.
 */

export const AUTOSAVE_DELAY_MS = 1200;

function mirrorKey(portfolioId: string): string {
  return `pf:draft:${portfolioId}`;
}

export interface DraftMirror {
  doc: unknown;
  savedAt: number;
}

export function writeMirror(portfolioId: string, doc: PortfolioDocument): void {
  try {
    const mirror: DraftMirror = { doc, savedAt: Date.now() };
    localStorage.setItem(mirrorKey(portfolioId), JSON.stringify(mirror));
  } catch {
    // Storage full or blocked — autosave still works, the mirror is a bonus.
  }
}

export function readMirror(portfolioId: string): DraftMirror | null {
  try {
    const raw = localStorage.getItem(mirrorKey(portfolioId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DraftMirror;
    // Validate through the schema: an old or corrupt mirror must never
    // crash the editor.
    migrateDocument(parsed.doc);
    return parsed;
  } catch {
    return null;
  }
}

export function clearMirror(portfolioId: string): void {
  try {
    localStorage.removeItem(mirrorKey(portfolioId));
  } catch {
    // ignore
  }
}

export function mirrorDiffers(portfolioId: string, doc: PortfolioDocument): boolean {
  const mirror = readMirror(portfolioId);
  if (!mirror) return false;
  return JSON.stringify(mirror.doc) !== JSON.stringify(doc);
}

/** Saves immediately. Returns true when the row was written. */
export async function saveNow(): Promise<boolean> {
  const { portfolioId, title, doc, serverVersion, title_touched } = useEditorStore.getState();
  if (!portfolioId) return false;

  if (!isSupabaseConfigured()) {
    // Dev without Supabase: pretend it worked so the editor stays usable.
    useEditorStore.setState({ saveState: "saved", dirty: false, lastSavedAt: Date.now() });
    return true;
  }

  useEditorStore.setState({ saveState: "saving" });

  const supabase = createClient();
  const payload: Record<string, unknown> = { document: doc };
  if (title_touched) payload.title = title;

  const { data, error } = await supabase
    .from("portfolios")
    .update(payload)
    .eq("id", portfolioId)
    .eq("version", serverVersion)
    .select("version")
    .single();

  if (error || !data) {
    // Zero rows = someone else saved first (or the row vanished).
    useEditorStore.getState().setConflict(structuredClone(doc));
    return false;
  }

  useEditorStore.getState().markSaved(data.version as number);
  clearMirror(portfolioId);
  return true;
}

export function useAutosave(portfolioId: string): void {
  // Subscription lives for the lifetime of the editor page.
  useEditorStore.subscribe((state, previous) => {
    if (state.doc === previous.doc && state.title === previous.title) return;
    if (state.saveState === "conflict") return;

    writeMirror(portfolioId, state.doc);
    if (!state.dirty) return;

    // Debounce via the store module scope so multiple subscribers can't
    // schedule competing saves.
    scheduleSave();
  });
}

let timer: ReturnType<typeof setTimeout> | null = null;

function scheduleSave(): void {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = null;
    void saveNow();
  }, AUTOSAVE_DELAY_MS);
}

/** Flush pending changes now (used by Cmd+S, blur, beforeunload). */
export function flushSave(): Promise<boolean> {
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
  const { dirty } = useEditorStore.getState();
  if (!dirty) return Promise.resolve(true);
  return saveNow();
}

/**
 * Overwrites the server row ignoring `version` — the "Keep mine" branch of
 * the conflict modal (plan §11.4).
 */
export async function forceSave(): Promise<boolean> {
  const { portfolioId, title, doc, title_touched } = useEditorStore.getState();
  if (!portfolioId || !isSupabaseConfigured()) {
    useEditorStore.getState().clearConflict();
    return true;
  }

  useEditorStore.setState({ saveState: "saving" });
  const supabase = createClient();
  const payload: Record<string, unknown> = { document: doc };
  if (title_touched) payload.title = title;

  const { data, error } = await supabase
    .from("portfolios")
    .update(payload)
    .eq("id", portfolioId)
    .select("version")
    .single();

  if (error || !data) {
    useEditorStore.setState({ saveState: "error" });
    return false;
  }

  useEditorStore.getState().markSaved(data.version as number);
  useEditorStore.getState().clearConflict();
  clearMirror(portfolioId);
  return true;
}

/** Pulls the server row and replaces the local document ("Reload server version"). */
export async function reloadServerVersion(): Promise<void> {
  const { portfolioId } = useEditorStore.getState();
  if (!portfolioId || !isSupabaseConfigured()) {
    useEditorStore.getState().clearConflict();
    return;
  }

  const supabase = createClient();
  const { data } = await supabase
    .from("portfolios")
    .select("document, version")
    .eq("id", portfolioId)
    .single();

  if (data?.document) {
    const doc = migrateDocument(data.document);
    useEditorStore.setState({ doc, serverVersion: data.version as number });
  }
  useEditorStore.getState().clearConflict();
}
