import { migrateDocument, type PortfolioDocument } from "@pf/schema";

/**
 * Guest-first portfolio storage (plan §11.4 revision): portfolios live in
 * this browser's localStorage instead of Supabase. One index entry per
 * portfolio plus one payload key each, so a save only rewrites the touched
 * document. Every read is validated through the schema so an old or corrupt
 * entry can never crash the UI.
 *
 * "Sign in to save online" later becomes an upgrade path on top of this:
 * the Supabase client modules stay in place for it.
 */

export interface LocalPortfolioMeta {
  id: string;
  title: string;
  templateId: string;
  createdAt: number;
  updatedAt: number;
}

const INDEX_KEY = "pf:portfolios";
const docKey = (id: string): string => `pf:portfolio:${id}`;

function hasStorage(): boolean {
  return typeof localStorage !== "undefined";
}

function readIndex(): LocalPortfolioMeta[] {
  if (!hasStorage()) return [];
  try {
    const raw = localStorage.getItem(INDEX_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (entry): entry is LocalPortfolioMeta =>
          typeof entry === "object" &&
          entry !== null &&
          typeof (entry as LocalPortfolioMeta).id === "string" &&
          typeof (entry as LocalPortfolioMeta).title === "string",
      )
      .sort((a, b) => b.updatedAt - a.updatedAt);
  } catch {
    return [];
  }
}

function writeIndex(entries: LocalPortfolioMeta[]): void {
  localStorage.setItem(INDEX_KEY, JSON.stringify(entries));
}

function newId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `pf-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function listLocalPortfolios(): LocalPortfolioMeta[] {
  return readIndex();
}

export function createLocalPortfolio(input: {
  templateId: string;
  title: string;
  doc: PortfolioDocument;
}): LocalPortfolioMeta {
  const now = Date.now();
  const meta: LocalPortfolioMeta = {
    id: newId(),
    title: input.title,
    templateId: input.templateId,
    createdAt: now,
    updatedAt: now,
  };
  if (hasStorage()) {
    writeIndex([meta, ...readIndex()]);
    localStorage.setItem(docKey(meta.id), JSON.stringify(input.doc));
  }
  return meta;
}

/** Loads one portfolio: metadata plus the schema-validated document. */
export function loadLocalPortfolio(
  id: string,
): { meta: LocalPortfolioMeta; doc: PortfolioDocument } | null {
  if (!hasStorage()) return null;
  const meta = readIndex().find((entry) => entry.id === id) ?? null;
  let doc: PortfolioDocument | null = null;
  try {
    const raw = localStorage.getItem(docKey(id));
    if (raw) doc = migrateDocument(JSON.parse(raw) as unknown);
  } catch {
    doc = null;
  }
  if (!doc) return null;
  return {
    meta: meta ?? {
      id,
      title: "Untitled portfolio",
      templateId: "unknown",
      createdAt: 0,
      updatedAt: 0,
    },
    doc,
  };
}

/** Writes the payload only — used per keystroke for crash safety. */
export function writeLocalPortfolio(id: string, doc: PortfolioDocument): void {
  if (!hasStorage()) return;
  try {
    localStorage.setItem(docKey(id), JSON.stringify(doc));
  } catch {
    // Storage full or blocked — the debounced save will surface errors
    // through the editor's save state; never crash the editor here.
  }
}

/** Persists the payload plus index metadata (title when renamed). */
export function saveLocalPortfolio(
  id: string,
  doc: PortfolioDocument,
  title: string,
  titleTouched: boolean,
): void {
  if (!hasStorage()) return;
  try {
    localStorage.setItem(docKey(id), JSON.stringify(doc));
    const entries = readIndex();
    const index = entries.findIndex((entry) => entry.id === id);
    if (index === -1) return;
    entries[index] = {
      ...entries[index]!,
      title: titleTouched ? title : entries[index]!.title,
      updatedAt: Date.now(),
    };
    writeIndex(entries);
  } catch {
    // Same as above: never let a storage error break the editor.
  }
}

export function deleteLocalPortfolio(id: string): void {
  if (!hasStorage()) return;
  try {
    writeIndex(readIndex().filter((entry) => entry.id !== id));
    localStorage.removeItem(docKey(id));
  } catch {
    // ignore
  }
}
