// Deep imports on purpose: pulling the renderer barrel would bundle React and
// zod into every export (plan R1/R5 — the runtime must stay ~KB, not ~100KB).
import { initMotion } from "@pf/renderer/motion";
import { initEffects } from "@pf/renderer/effects";

/**
 * The browser runtime that gets bundled into every export (plan §13.1).
 * Bundled once per server via esbuild and inlined as an IIFE — zero runtime
 * dependencies, ~8 KB minified.
 *
 * The renderer stylesheet, theme tokens and the intro's force-hide bootstrap
 * are already inline in the markup; this entry only starts the runtimes.
 */

declare global {
  interface Window {
    __pfBootstrapped?: boolean;
  }
}

function boot(): void {
  if (window.__pfBootstrapped) return;
  window.__pfBootstrapped = true;

  initMotion(document);

  const host = document.querySelector<HTMLElement>(".pf-document");
  if (host?.dataset.pfEffects) {
    try {
      const effects = JSON.parse(host.dataset.pfEffects) as Parameters<typeof initEffects>[1];
      if (effects) initEffects(document, effects);
    } catch {
      // Malformed effect config → effects stay off; the page still works.
    }
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot, { once: true });
} else {
  boot();
}
