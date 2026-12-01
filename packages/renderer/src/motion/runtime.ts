/**
 * Vanilla motion runtime (plan §8.4).
 *
 * Framework-free on purpose: this file is what gets inlined into the exported
 * HTML (Phase 6) and what the editor preview mounts. No React, no libraries.
 *
 * Responsibilities in Phase 1: load/scroll/hover triggers and the shared
 * IntersectionObserver. The full registry, number animator and theme
 * controller arrive in Phase 3 — `window.__pf.replay()` is reserved now.
 */

interface PfGlobal {
  replay?: (root?: ParentNode) => void;
}

function triggerElement(el: HTMLElement): void {
  el.classList.add("pf-in");
}

export function initMotion(root: ParentNode = document): () => void {
  const elements = Array.from(
    root.querySelectorAll<HTMLElement>("[data-pf-motion]"),
  ).filter((el) => !el.classList.contains("pf-in"));

  const cleanups: Array<() => void> = [];
  const reduced =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const scrollTargets: HTMLElement[] = [];

  for (const el of elements) {
    const trigger = el.dataset.pfTrigger ?? "scroll";

    if (reduced) {
      // Jump straight to the end state; no observers, no timers.
      triggerElement(el);
      continue;
    }

    if (trigger === "load") {
      const delay = Number(el.dataset.pfDelay ?? 0);
      const timer = window.setTimeout(() => triggerElement(el), delay);
      cleanups.push(() => window.clearTimeout(timer));
    } else if (trigger === "hover") {
      if (!window.matchMedia("(hover: hover)").matches) {
        // Touch devices: show the end state rather than a dead animation.
        triggerElement(el);
        continue;
      }
      const enter = () => triggerElement(el);
      el.addEventListener("pointerenter", enter, { once: true });
      cleanups.push(() => el.removeEventListener("pointerenter", enter));
    } else {
      scrollTargets.push(el);
    }
  }

  if (scrollTargets.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          triggerElement(entry.target as HTMLElement);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -10% 0px" },
    );
    scrollTargets.forEach((el) => observer.observe(el));
    cleanups.push(() => observer.disconnect());
  }

  return () => cleanups.forEach((cleanup) => cleanup());
}

/**
 * Re-runs every animation under `root` (plan §11.6). Used by the editor's
 * Replay button; a no-op in exported pages.
 */
export function replayMotion(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>(".pf-in").forEach((el) => {
    el.classList.remove("pf-in");
  });
  // Force a style recalculation so transitions restart from the hidden state.
  void document.body.offsetHeight;
  initMotion(root);
}

/** Adds `.pf-in` everywhere — used when motion is disabled entirely. */
export function finishMotion(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>("[data-pf-motion]").forEach((el) => {
    el.classList.add("pf-in");
  });
}

declare global {
  interface Window {
    __pf?: PfGlobal;
  }
}

if (typeof window !== "undefined") {
  window.__pf = window.__pf ?? {};
  window.__pf.replay = (root?: ParentNode) => replayMotion(root ?? document);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => initMotion());
  } else {
    initMotion();
  }
}
