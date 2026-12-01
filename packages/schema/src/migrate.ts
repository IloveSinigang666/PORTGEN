import { DOCUMENT_VERSION, PortfolioDocument } from "./document";

export class UnsupportedDocumentVersionError extends Error {
  constructor(public readonly found: number) {
    super(
      `Document version ${found} is newer than this build supports (${DOCUMENT_VERSION}).`,
    );
    this.name = "UnsupportedDocumentVersionError";
  }
}

type RawDocument = Record<string, unknown>;

/**
 * Migration functions are keyed by the version they migrate *from*.
 * Add `2: v1ToV2` when DOCUMENT_VERSION becomes 2.
 */
const MIGRATIONS: Record<number, (doc: RawDocument) => RawDocument> = {
  // Pre-1 documents have no `version` field. Zod defaults fill in the gaps, so
  // all this needs to do is stamp the version and let the schema validate.
  0: (doc) => ({ ...doc, version: 1 }),
};

/**
 * Normalises anything that came from storage, an import, or a template into a
 * valid `PortfolioDocument`.
 *
 * @throws {UnsupportedDocumentVersionError} when the document is from the future.
 * @throws {import("zod").ZodError} when the document cannot be repaired.
 */
export function migrateDocument(raw: unknown): PortfolioDocument {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    throw new TypeError("A portfolio document must be a JSON object.");
  }

  let doc = raw as RawDocument;
  const rawVersion = doc.version;
  const version =
    typeof rawVersion === "number" && Number.isInteger(rawVersion) ? rawVersion : 0;

  if (version > DOCUMENT_VERSION) {
    throw new UnsupportedDocumentVersionError(version);
  }

  for (let from = version; from < DOCUMENT_VERSION; from += 1) {
    const migrate = MIGRATIONS[from];
    if (!migrate) {
      throw new Error(`Missing migration from document version ${from}.`);
    }
    doc = migrate(doc);
  }

  return PortfolioDocument.parse(doc);
}
