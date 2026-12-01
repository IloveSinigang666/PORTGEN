import { createRequire } from "node:module";

/**
 * Loads @pf/export at RUNTIME via createRequire.
 *
 * Why the indirection (plan §13.1 note): Next forbids `react-dom/server`
 * anywhere in its bundle, and Turbopack traces workspace packages even when
 * they're marked external. A CJS build loaded through createRequire keeps the
 * export pipeline completely outside the Next graph while reusing the exact
 * same code the tests exercise.
 */

// eslint-disable-next-line @typescript-eslint/consistent-type-imports -- dynamic-import type is the only way to type a runtime require
type ExportModule = typeof import("@pf/export");

let cached: ExportModule | null = null;

export function exportModule(): ExportModule {
  if (!cached) {
    const require = createRequire(import.meta.url);
    // Assembled at runtime so the bundler can't trace it — the CJS build must
    // never enter the Next module graph.
    const specifier = ["@pf", "export"].join("/");
    cached = require(specifier) as ExportModule;
  }
  return cached!;
}
