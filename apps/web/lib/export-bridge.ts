/**
 * Loads @pf/export at RUNTIME, outside the Next module graph.
 *
 * Why the indirection (plan §13.1 note): Next forbids `react-dom/server`
 * anywhere in its bundle, and Turbopack traces workspace packages even when
 * they're marked external. A CJS build loaded through a real Node require
 * keeps the export pipeline completely outside the Next graph while reusing
 * the exact same code the tests exercise.
 *
 * `eval("require")` is the one require form Turbopack cannot statically
 * rewrite — it stays a genuine Node module require in both `next dev` and
 * `next start`. A local `const require = createRequire(...)` does NOT survive
 * the dev-mode transform (Turbopack rewrites calls named `require`, which
 * surfaces as "Cannot find module as expression is too dynamic").
 */

// eslint-disable-next-line @typescript-eslint/consistent-type-imports -- dynamic-import type is the only way to type a runtime require
type ExportModule = typeof import("@pf/export");

let cached: ExportModule | null = null;

export function exportModule(): ExportModule {
  if (!cached) {
    // Assembled at runtime so the bundler can't trace it — the CJS build must
    // never enter the Next module graph.
    const nodeRequire = eval("require") as NodeRequire;
    const specifier = ["@pf", "export"].join("/");
    cached = nodeRequire(specifier) as ExportModule;
  }
  return cached!;
}
