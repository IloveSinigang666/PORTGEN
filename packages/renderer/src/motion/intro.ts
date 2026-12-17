/**
 * Intro lifecycle (plan §9.1): MOUNTED → WAITING → REVEALING → DONE.
 *
 * Safety net (plan §9.3) — every path ends with the overlay hidden:
 *  1. CSS hides the overlay entirely for `html:not(.pf-js)` and reduced motion.
 *  2. An inline bootstrap timeout (emitted by <Document>) force-hides it
 *     independent of this module.
 *  3. Asset waiting races a hard 2 s timeout.
 *  4. Any runtime error while mounted force-hides via the window error hook.
 *
 * The overlay node is HIDDEN, never removed from the DOM — the editor renders
 * it inside React and deleting React-managed nodes is not allowed. Hidden via
 * `display:none`, so exports behave identically.
 */

import { isIntroFxPreset, mountIntroFx } from "./intro-fx";

interface IntroConfig {
  preset: string;
  minDuration: number;
  maxDuration: number;
  waitForAssets: boolean;
  show: "always" | "session";
  skippable: boolean;
  gate?: { label: string };
}

const SESSION_KEY = "pf-intro-seen";
const ASSET_TIMEOUT_MS = 2000;

export interface IntroInitOptions {
  /**
   * Builder surfaces (editor canvas, preview) ignore the once-per-session
   * flag: the person building must see the intro on every load, or the intro
   * reads as broken after its first play. Visitor surfaces (hosted pages,
   * exports) keep the configured behaviour.
   */
  ignoreIntroSession?: boolean;
}

function configOf(overlay: HTMLElement): IntroConfig | null {
  const raw = overlay.dataset.pfIntro;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as IntroConfig;
  } catch {
    return null;
  }
}

function assetsReady(): Promise<void> {
  return new Promise((resolve) => {
    const timer = window.setTimeout(resolve, ASSET_TIMEOUT_MS);
    if (document.readyState === "complete") {
      window.clearTimeout(timer);
      resolve();
      return;
    }
    window.addEventListener(
      "load",
      () => {
        window.clearTimeout(timer);
        resolve();
      },
      { once: true },
    );
  });
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export function initIntro(
  root: ParentNode,
  cleanups: Array<() => void>,
  options: IntroInitOptions = {},
): void {
  const overlay = root.querySelector<HTMLElement>("#pf-intro");
  if (!overlay || overlay.dataset.pfIntroInit === "1") return;
  const config = configOf(overlay);
  if (!config) return;

  overlay.dataset.pfIntroInit = "1";

  // Reduced motion is handled by CSS (display:none); nothing to run.
  if (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    overlay.classList.add("pf-intro--hidden");
    return;
  }

  // "session" shows the intro once per browser session.
  if (config.show === "session" && !options.ignoreIntroSession) {
    try {
      if (sessionStorage.getItem(SESSION_KEY)) {
        overlay.classList.add("pf-intro--hidden");
        return;
      }
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Storage blocked → treat as "always".
    }
  }

  // FX presets (shader-reveal / particle-assemble) mount into the overlay.
  // Any capability failure returns null and the plain CSS fade continues.
  const fx = isIntroFxPreset(config.preset)
    ? mountIntroFx(overlay, config.preset, cleanups)
    : null;

  let done = false;

  function finishReveal(): void {
    // Drop listeners + FX last: the outro needs its canvas alive.
    cleanups.forEach((cleanup) => cleanup());
    cleanups.length = 0;

    overlay!.classList.add("pf-intro--revealing");
    const exitMs = config!.preset === "gate" ? 250 : 750;
    window.setTimeout(() => {
      overlay!.classList.add("pf-intro--hidden");
      overlay!.classList.remove("pf-intro--revealing");
      document.querySelector("main")?.removeAttribute("inert");
      window.dispatchEvent(new CustomEvent("pf:intro-done"));
    }, exitMs);
  }

  function reveal(): void {
    if (done) return;
    done = true;
    if (fx) {
      // FX presets play their exit first; a wedged frame can never hold the
      // page (§9.3) — the outro races a hard cap.
      void Promise.race([fx.outro(), wait(900)]).then(finishReveal, finishReveal);
    } else {
      finishReveal();
    }
  }

  // --- skip affordances ---
  if (config.skippable || config.preset === "gate") {
    const skip = () => reveal();
    if (config.preset === "gate") {
      overlay.querySelector("[data-pf-intro-enter]")?.addEventListener("click", skip);
      // the page behind a gate must not be interactive until dismissed
      document.querySelector("main")?.setAttribute("inert", "");
    } else {
      overlay.addEventListener("click", skip);
    }

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" || event.key === "Enter") reveal();
    };
    const onScroll = () => reveal();
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", onScroll, { passive: true, once: true });
    window.addEventListener("touchmove", onScroll, { passive: true, once: true });
    cleanups.push(() => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onScroll);
      window.removeEventListener("touchmove", onScroll);
    });
  }

  // --- error backstop: any crash while mounted must not trap the visitor ---
  const onError = () => reveal();
  window.addEventListener("error", onError, { once: true });
  cleanups.push(() => window.removeEventListener("error", onError));

  // --- the sequence itself ---
  const sequence = (async () => {
    if (config.preset === "gate") return; // waits for the button, not timers

    const timer = runCounter(overlay, config.minDuration);

    const waits: Promise<void>[] = [wait(config.minDuration)];
    if (config.waitForAssets) waits.push(assetsReady());
    if (timer) waits.push(timer);

    // Hard cap (plan §9.3): even a wedged timer cannot hold the page.
    await Promise.race([Promise.all(waits), wait(config.maxDuration)]);
    reveal();
  })();

  void sequence.catch(() => reveal());
}

/** Animated 0→100 for counter-curtain. Returns a promise resolved at 100. */
function runCounter(overlay: HTMLElement, durationMs: number): Promise<void> | null {
  const counter = overlay.querySelector<HTMLElement>("[data-pf-intro-counter]");
  if (!counter) return null;

  const target = Number(counter.dataset.pfIntroCounter ?? "100");
  const start = performance.now();

  return new Promise((resolve) => {
    function frame(now: number): void {
      const t = Math.min(1, (now - start) / Math.max(1, durationMs));
      const eased = 1 - Math.pow(1 - t, 3);
      counter!.textContent = String(Math.round(eased * target));
      // Progress as a CSS var so presets can visualize it (ring-count).
      overlay.style.setProperty("--pf-intro-progress", eased.toFixed(4));
      if (t < 1) window.requestAnimationFrame(frame);
      else resolve();
    }
    window.requestAnimationFrame(frame);
  });
}

/**
 * Editor replay support: clears the session flag so the next mount replays.
 */
export function resetIntroSession(): void {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}
