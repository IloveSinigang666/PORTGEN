/**
 * Deterministic-ish unique ids for documents created in the browser or on the
 * server. This is *not* used during render (R8), only when building a document.
 */
export function newId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  // Fallback for exotic runtimes. Collision risk is irrelevant at document scale.
  return `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}
