"use client";

import {
  createEmptyDocument,
  createSection,
  type PortfolioDocument,
  type Section,
  type SectionType,
} from "@pf/schema";
import { create } from "zustand";
import { applyEdit, redo, undo, type EditTag, type HistoryState } from "./history";

export type SaveState = "idle" | "saving" | "saved" | "error" | "conflict";
export type Device = "mobile" | "tablet" | "desktop";
export type CanvasMode = "edit" | "interact";

export const DEVICE_WIDTHS: Record<Device, number> = {
  mobile: 390,
  tablet: 834,
  desktop: 1440,
};

/**
 * Single effect slot per host: older documents may hold duplicates (e.g.
 * cursor-trail added twice) — keep the first and drop the rest. Applied on
 * every document entry point (init / replace) so lists and React keys stay
 * unique.
 */
function sanitizeDocument(doc: PortfolioDocument): PortfolioDocument {
  const next = structuredClone(doc);
  const seen = new Set<string>();
  next.effects.items = next.effects.items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
  return next;
}

interface EditorState {
  portfolioId: string;
  title: string;
  doc: PortfolioDocument;
  serverVersion: number;
  title_touched: boolean;

  selectedSectionId: string | null;
  selectedSlot: string | null;
  selectedElement: string | null;
  device: Device;
  canvasMode: CanvasMode;
  activeTab: "content" | "style" | "motion" | "intro" | "effects";

  saveState: SaveState;
  dirty: boolean;
  lastSavedAt: number | null;
  conflictBackup: PortfolioDocument | null;
  /** Bumped to force the canvas preview (and its intro) to remount. */
  introReplayKey: number;
  presentMode: boolean;

  history: HistoryState;
  lastEdit: EditTag | null;

  init: (input: { portfolioId: string; title: string; doc: PortfolioDocument; serverVersion: number }) => void;
  setTitle: (title: string) => void;

  selectSection: (id: string | null) => void;
  selectSlot: (slot: string | null) => void;
  selectElement: (elementId: string | null) => void;
  setDevice: (device: Device) => void;
  setCanvasMode: (mode: CanvasMode) => void;
  setActiveTab: (tab: "content" | "style" | "motion" | "intro" | "effects") => void;

  addSection: (type: SectionType) => void;
  removeSection: (id: string) => void;
  duplicateSection: (id: string) => void;
  moveSection: (fromIndex: number, toIndex: number) => void;

  patchSection: (id: string, patch: (section: Section) => void, coalesceKey?: string) => void;
  patchMeta: (patch: (meta: PortfolioDocument["meta"]) => void, coalesceKey?: string) => void;
  patchTheme: (patch: (theme: PortfolioDocument["theme"]) => void, coalesceKey?: string) => void;
  patchIntro: (patch: (intro: PortfolioDocument["intro"]) => void, coalesceKey?: string) => void;

  replaceDocument: (doc: PortfolioDocument) => void;

  undo: () => void;
  redo: () => void;

  setSaveState: (saveState: SaveState) => void;
  markSaved: (serverVersion: number) => void;
  setConflict: (backup: PortfolioDocument) => void;
  clearConflict: () => void;
  bumpIntroReplay: () => void;
  setPresentMode: (present: boolean) => void;
}

/**
 * The whole editor is a function of `doc`. Every mutation goes through
 * `commit`, which owns history and the dirty flag (plan §11.2).
 */
export const useEditorStore = create<EditorState>((set, get) => ({
  portfolioId: "",
  title: "",
  doc: createStubDoc(),
  serverVersion: 0,
  title_touched: false,

  selectedSectionId: null,
  selectedSlot: null,
  selectedElement: null,
  device: "desktop",
  canvasMode: "edit",
  activeTab: "content",

  saveState: "idle",
  dirty: false,
  lastSavedAt: null,
  conflictBackup: null,
  introReplayKey: 0,
  presentMode: false,

  history: { past: [], future: [] },
  lastEdit: null,

  init: ({ portfolioId, title, doc, serverVersion }) =>
    set({
      portfolioId,
      title,
      doc: sanitizeDocument(doc),
      serverVersion,
      title_touched: false,
      selectedSectionId: null,
      selectedSlot: null,
      selectedElement: null,
      saveState: "idle",
      dirty: false,
      history: { past: [], future: [] },
      lastEdit: null,
      conflictBackup: null,
    }),

  setTitle: (title) => set({ title, title_touched: true, dirty: true, saveState: "idle" }),

  selectSlot: (slot: string | null) => set({ selectedSlot: slot, selectedElement: null }),

  selectElement: (elementId: string | null) => set({ selectedElement: elementId, selectedSlot: null }),

  selectSection: (id) =>
    set((state) => ({
      selectedSectionId: id,
      selectedSlot: null,
      selectedElement: null,
      activeTab: id ? (state.activeTab === "intro" ? "content" : state.activeTab) : state.activeTab,
    })),
  setDevice: (device) => set({ device }),
  setCanvasMode: (canvasMode) => set({ canvasMode }),
  setActiveTab: (activeTab) => set({ activeTab }),

  setPresentMode: (present) => set({ presentMode: present, selectedSectionId: null }),

  addSection: (type) => {
    const { doc } = get();
    const section = createSection(type);
    const selected = doc.sections.findIndex((s) => s.id === get().selectedSectionId);
    const insertAt = selected >= 0 ? selected + 1 : doc.sections.length;
    commit(set, get, (draft) => {
      draft.sections.splice(insertAt, 0, section);
    }, `add:${type}`);
    set({ selectedSectionId: section.id, activeTab: "content" });
  },

  removeSection: (id) => {
    const { doc, selectedSectionId } = get();
    if (doc.sections.length <= 1) return;
    commit(set, get, (draft) => {
      const index = draft.sections.findIndex((s) => s.id === id);
      if (index >= 0) draft.sections.splice(index, 1);
    }, `remove:${id}`);
    if (selectedSectionId === id) set({ selectedSectionId: null });
  },

  duplicateSection: (id) => {
    const { doc } = get();
    const index = doc.sections.findIndex((s) => s.id === id);
    if (index < 0) return;
    const source = structuredClone(doc.sections[index]!);
    source.id = crypto.randomUUID();
    commit(set, get, (draft) => {
      draft.sections.splice(index + 1, 0, source);
    }, `duplicate:${id}`);
    set({ selectedSectionId: source.id });
  },

  moveSection: (fromIndex, toIndex) => {
    const { doc } = get();
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;
    if (fromIndex >= doc.sections.length || toIndex >= doc.sections.length) return;
    commit(set, get, (draft) => {
      const [moved] = draft.sections.splice(fromIndex, 1);
      if (moved) draft.sections.splice(toIndex, 0, moved);
    }, undefined);
  },

  patchSection: (id, patch, coalesceKey) =>
    commit(set, get, (draft) => {
      const section = draft.sections.find((s) => s.id === id);
      if (section) patch(section);
    }, coalesceKey ? `${id}:${coalesceKey}` : undefined),

  patchMeta: (patch, coalesceKey) =>
    commit(set, get, (draft) => patch(draft.meta), coalesceKey ? `meta:${coalesceKey}` : undefined),

  patchTheme: (patch, coalesceKey) =>
    commit(set, get, (draft) => patch(draft.theme), coalesceKey ? `theme:${coalesceKey}` : undefined),

  patchIntro: (patch, coalesceKey) =>
    commit(set, get, (draft) => patch(draft.intro), coalesceKey ? `intro:${coalesceKey}` : undefined),

  replaceDocument: (doc) =>
    set({ doc: sanitizeDocument(doc), dirty: true, saveState: "idle", selectedSectionId: null }),

  undo: () => {
    const { history, doc } = get();
    const result = undo(history, doc);
    if (!result) return;
    set({ doc: result.doc, history: result.history, dirty: true, saveState: "idle", lastEdit: null });
  },

  redo: () => {
    const { history, doc } = get();
    const result = redo(history, doc);
    if (!result) return;
    set({ doc: result.doc, history: result.history, dirty: true, saveState: "idle", lastEdit: null });
  },

  setSaveState: (saveState) => set({ saveState }),
  markSaved: (serverVersion) => set({ serverVersion, dirty: false, saveState: "saved", lastSavedAt: Date.now() }),
  setConflict: (backup) => set({ saveState: "conflict", conflictBackup: backup }),
  clearConflict: () => set({ saveState: "idle", conflictBackup: null }),

  bumpIntroReplay: () =>
    set((state) => ({
      introReplayKey: state.introReplayKey + 1,
      doc: state.doc,
    })),
}));

type Setter = (partial: Partial<EditorState>) => void;
type Getter = () => EditorState;

/** Immutable-enough edit: clone → mutate → validate → commit with history. */
function commit(
  set: Setter,
  get: Getter,
  mutate: (draft: PortfolioDocument) => void,
  coalesceKey: string | undefined,
): void {
  const { doc, history, lastEdit } = get();
  const now = Date.now();
  const { history: nextHistory, coalesced } = applyEdit(history, doc, coalesceKey, now, lastEdit);

  const draft = structuredClone(doc);
  mutate(draft);

  set({
    doc: draft,
    history: nextHistory,
    lastEdit: coalesceKey ? { coalesceKey, at: now } : null,
    dirty: true,
    saveState: get().saveState === "conflict" ? "conflict" : "idle",
  });
  void coalesced;
}

function createStubDoc(): PortfolioDocument {
  // Replaced by init() before the editor renders anything meaningful.
  return createEmptyDocument();
}
