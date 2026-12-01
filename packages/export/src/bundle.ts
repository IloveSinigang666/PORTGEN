import { build } from "esbuild";
import { fileURLToPath } from "node:url";

/**
 * Bundles the export runtime once per server process and caches the result
 * (plan §13.1: "the route does zero bundling per request — otherwise the
 * first export takes 5s").
 */

let cached: string | null = null;
let pending: Promise<string> | null = null;

export async function runtimeBundle(): Promise<string> {
  if (cached) return cached;
  if (pending) return pending;

  pending = (async () => {
    const result = await build({
      entryPoints: [fileURLToPath(new URL("./runtime-entry.ts", import.meta.url))],
      bundle: true,
      minify: true,
      format: "iife",
      target: "es2019",
      platform: "browser",
      write: false,
      legalComments: "none",
      logLevel: "silent",
    });
    const js = result.outputFiles[0]!.text;
    cached = js;
    return js;
  })();

  try {
    return await pending;
  } finally {
    pending = null;
  }
}

/** Test hook. */
export function clearRuntimeBundleCache(): void {
  cached = null;
  pending = null;
}
