import { useEditorStore } from "@/lib/store/editor";
import { saveLocalPortfolio, writeLocalPortfolio } from "@/lib/local-portfolios";

/**
 * Autosave (plan §11.4, guest-first): a 1200 ms debounce writes to this
 * device's storage. Every keystroke also lands in storage immediately, so a
 * crash never loses more than a keystroke. There is no server copy in guest
 * mode, which means saves cannot fail and the conflict flow stays dormant.
 */

export const AUTOSAVE_DELAY_MS = 1200;

/** Persists the document (and title, if renamed) to this device now. */
export function saveNow(): boolean {
  const { portfolioId, title, doc, title_touched } = useEditorStore.getState();
  if (!portfolioId) return false;

  saveLocalPortfolio(portfolioId, doc, title, title_touched);
  useEditorStore.setState({ saveState: "saved", dirty: false, lastSavedAt: Date.now() });
  return true;
}

export function useAutosave(portfolioId: string): void {
  // Subscription lives for the lifetime of the editor page.
  useEditorStore.subscribe((state, previous) => {
    if (state.doc === previous.doc && state.title === previous.title) return;
    if (state.saveState === "conflict") return;

    // Keystroke-level crash safety: the payload is in storage before the
    // debounced save is even scheduled.
    writeLocalPortfolio(portfolioId, state.doc);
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
    saveNow();
  }, AUTOSAVE_DELAY_MS);
}

/** Flush pending changes now (used by Cmd+S, blur, beforeunload). */
export function flushSave(): boolean {
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
  const { dirty } = useEditorStore.getState();
  if (!dirty) return true;
  return saveNow();
}

/** The conflict flow cannot trigger in guest mode; kept for the modal. */
export function forceSave(): boolean {
  const ok = saveNow();
  useEditorStore.getState().clearConflict();
  return ok;
}

/** No server copy to reload in guest mode; kept for the modal. */
export function reloadServerVersion(): void {
  useEditorStore.getState().clearConflict();
}
