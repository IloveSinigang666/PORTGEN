import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Package layout anchors that work in BOTH execution contexts:
 *
 * - TS source (vitest, ESM): `import.meta.url` → `packages/export/src/*.ts`
 * - CJS bundle (`dist/index.cjs` loaded via require): `__dirname` →
 *   `packages/export/dist`
 *
 * esbuild lowers `import.meta` to an empty object in CJS output, so
 * `import.meta.url` is undefined there — `__dirname` is the only reliable
 * anchor inside the bundle. The `typeof` guard keeps the ESM path safe
 * (where `__dirname` doesn't exist).
 */
const IN_CJS_BUNDLE = typeof __dirname !== "undefined";

/** Directory containing this package's source files. */
export const SRC_DIR = IN_CJS_BUNDLE
  ? path.join(__dirname, "..", "src")
  : path.dirname(fileURLToPath(import.meta.url));

/** Workspace `packages/` directory — sibling packages live here. */
export const PACKAGES_DIR = IN_CJS_BUNDLE
  ? path.resolve(__dirname, "..", "..")
  : path.resolve(SRC_DIR, "..", "..");
