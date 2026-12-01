import type { PortfolioDocument } from "@pf/schema";

/**
 * Snapshot history (plan §11.3).
 *
 * Plain arrays of structured clones, newest last. Capped so a long session
 * can't balloon memory. Typing in a text field must be ONE undo entry, which
 * is what `coalesceKey` is for: consecutive edits sharing a key within the
 * coalesce window replace the current state instead of pushing a new entry.
 */

export const HISTORY_LIMIT = 50;
export const COALESCE_WINDOW_MS = 600;

export interface HistoryState {
  past: PortfolioDocument[];
  future: PortfolioDocument[];
}

export interface EditTag {
  coalesceKey: string;
  at: number;
}

export function shouldCoalesce(
  lastEdit: EditTag | null,
  coalesceKey: string | undefined,
  now: number,
): boolean {
  if (!coalesceKey || !lastEdit) return false;
  return (
    lastEdit.coalesceKey === coalesceKey && now - lastEdit.at < COALESCE_WINDOW_MS
  );
}

/**
 * Applies an edit to the history. Returns the new past/future and whether the
 * edit opened a new history entry.
 */
export function applyEdit(
  history: HistoryState,
  current: PortfolioDocument,
  coalesceKey: string | undefined,
  now: number,
  lastEdit: EditTag | null,
): { history: HistoryState; coalesced: boolean } {
  if (shouldCoalesce(lastEdit, coalesceKey, now)) {
    return { history, coalesced: true };
  }

  const past = [...history.past, structuredClone(current)];
  if (past.length > HISTORY_LIMIT) past.shift();

  return { history: { past, future: [] }, coalesced: false };
}

export function undo(history: HistoryState, current: PortfolioDocument) {
  const previous = history.past[history.past.length - 1];
  if (!previous) return null;
  return {
    doc: previous,
    history: {
      past: history.past.slice(0, -1),
      future: [...history.future, structuredClone(current)],
    },
  };
}

export function redo(history: HistoryState, current: PortfolioDocument) {
  const next = history.future[history.future.length - 1];
  if (!next) return null;
  return {
    doc: next,
    history: {
      past: [...history.past, structuredClone(current)],
      future: history.future.slice(0, -1),
    },
  };
}
