/**
 * Vanilla motion runtime (plan §8.4).
 *
 * Framework-free on purpose: this file is what gets inlined into exported
 * HTML (Phase 6) and what the editor preview mounts. No React, no libraries.
 *
 * Responsibilities:
 *  - load / scroll / hover triggers via one shared IntersectionObserver
 *  - text: typewriter + scramble (split spans emitted at build time)
 *  - numbers: count up/down, odometer, digit scramble, progress ring
 *  - theme: scroll-driven palette morph from section overrides
 *  - reduced-motion → everything jumps to its final state
 *  - `window.__pf.replay()` for the editor's Replay button
 */

import { initIntro, resetIntroSession } from "./intro";

interface ThemeOverride {
  bg?: string;
  fg?: string;
  muted?: string;
  surface?: string;
  border?: string;
  accent?: string;
  accent2?: string;
}

const THEME_TOKENS: Record<keyof ThemeOverride, string> = {
  bg: "--pf-color-bg",
  fg: "--pf-color-fg",
  muted: "--pf-color-muted",
  surface: "--pf-color-surface",
  border: "--pf-color-border",
  accent: "--pf-color-accent",
  accent2: "--pf-color-accent-2",
};

const EASINGS: Record<string, (t: number) => number> = {
  linear: (t) => t,
  "ease-out": (t) => 1 - Math.pow(1 - t, 3),
  "expo-out": (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  spring: (t) => 1 - Math.pow(1 - t, 5),
};

function isReduced(): boolean {
  return (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function durationOf(el: HTMLElement, fallback = 700): number {
  const raw = el.style.getPropertyValue("--pf-duration");
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function easingOf(el: HTMLElement): (t: number) => number {
  const name = el.dataset.pfEasing ?? "expo-out";
  return EASINGS[name] ?? EASINGS["expo-out"]!;
}

/* ------------------------------ activation ------------------------------- */

function activate(el: HTMLElement): void {
  if (el.dataset.pfActive === "1") return;
  el.dataset.pfActive = "1";
  el.classList.add("pf-in");

  if (el.matches('[data-pf-motion~="typewriter"]')) runTypewriter(el);
  if (el.matches('[data-pf-motion~="scramble"]')) runScramble(el);

  if (el.dataset.pfCount !== undefined) {
    if (el.matches('[data-pf-motion~="odometer"]')) runOdometer(el);
    else if (el.matches('[data-pf-motion~="digit-scramble"]')) runDigitScramble(el);
    else if (el.matches('[data-pf-motion~="progress-ring"]')) runRing(el);
    else runCounter(el);
  }
}

/* ------------------------------- typewriter ------------------------------ */

function splitChars(el: HTMLElement): HTMLElement[] {
  return Array.from(el.querySelectorAll<HTMLElement>("[data-pf-split-char]"));
}

function runTypewriter(el: HTMLElement): void {
  const chars = splitChars(el);
  if (chars.length === 0) return;
  const perChar = Math.max(16, durationOf(el, 900) / chars.length);

  // Reveal one char at a time; CSS keeps unrevealed chars invisible.
  chars.forEach((char, index) => {
    window.setTimeout(() => char.classList.add("pf-typed"), index * perChar);
  });
}

const GLYPHS = "abcdefghjkmnpqrstvwxyz#$%&@!?*+<>/";

function runScramble(el: HTMLElement): void {
  const chars = splitChars(el);
  if (chars.length === 0) return;
  const original = chars.map((char) => char.textContent ?? "");
  const perChar = Math.max(12, durationOf(el, 900) / (chars.length + 8));
  let settled = 0;

  const interval = window.setInterval(() => {
    settled += 1;
    chars.forEach((char, index) => {
      if (index < settled) {
        char.textContent = original[index] ?? "";
        char.classList.add("pf-typed");
      } else {
        char.textContent = GLYPHS[Math.floor(Math.random() * GLYPHS.length)]!;
      }
    });
    if (settled >= chars.length) window.clearInterval(interval);
  }, perChar);
}

/* -------------------------------- numbers -------------------------------- */

function countParts(el: HTMLElement): {
  value: number;
  prefix: string;
  suffix: string;
  decimals: number;
  direction: "up" | "down";
} {
  return {
    value: Number.parseFloat(el.dataset.pfCount ?? "0"),
    prefix: el.dataset.pfPrefix ?? "",
    suffix: el.dataset.pfSuffix ?? "",
    decimals: Number.parseInt(el.dataset.pfDecimals ?? "0", 10) || 0,
    direction: (el.dataset.pfDirection as "up" | "down") ?? "up",
  };
}

function writeCount(el: HTMLElement, value: number, decimals: number, prefix: string, suffix: string): void {
  el.textContent = `${prefix}${new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)}${suffix}`;
}

function runCounter(el: HTMLElement): void {
  const { value, prefix, suffix, direction } = countParts(el);
  const decimals = Number.parseInt(el.dataset.pfDecimals ?? "0", 10) || 0;
  const from = direction === "down" ? value + Math.max(10, Math.abs(value)) : 0;
  const duration = durationOf(el, 1400);
  const ease = easingOf(el);
  const start = performance.now();

  writeCount(el, from, decimals, prefix, suffix);

  function frame(now: number): void {
    const t = Math.min(1, (now - start) / duration);
    const eased = ease(t);
    const current = from + (value - from) * eased;
    writeCount(el, current, decimals, prefix, suffix);
    if (t < 1) window.requestAnimationFrame(frame);
    else writeCount(el, value, decimals, prefix, suffix);
  }
  window.requestAnimationFrame(frame);
}

function runOdometer(el: HTMLElement): void {
  const { prefix, suffix } = countParts(el);
  const finalText = el.dataset.pfFinal ?? el.textContent ?? "";
  const digitsPortion = finalText.slice(prefix.length, finalText.length - suffix.length);

  const reel = document.createElement("span");
  reel.className = "pf-odometer";
  const digits = digitsPortion.split("");

  digits.forEach((digit) => {
    const column = document.createElement("span");
    column.className = "pf-odometer__reel";
    const isDigit = /\d/.test(digit);
    const stop = isDigit ? Number.parseInt(digit, 10) : 0;
    const sequence = isDigit ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0] : [digit];
    for (const glyph of sequence) {
      const row = document.createElement("span");
      row.textContent = String(glyph);
      column.appendChild(row);
    }
    if (isDigit) {
      column.dataset.stop = String(stop);
    } else {
      column.style.transform = "none";
      delete column.dataset.stop;
    }
    reel.appendChild(column);
  });

  el.textContent = "";
  el.appendChild(reel);

  // Next frame: slide each reel to its stop digit.
  window.requestAnimationFrame(() => {
    reel.querySelectorAll<HTMLElement>(".pf-odometer__reel").forEach((column) => {
      if (column.dataset.stop === undefined) return;
      column.style.transform = `translateY(-${column.dataset.stop}em)`;
    });
  });

  // Restore the plain text (grouped formatting) once the roll finishes.
  window.setTimeout(() => {
    el.textContent = finalText;
    delete el.dataset.pfOdometer;
  }, durationOf(el, 1400) + 100);
}

function runDigitScramble(el: HTMLElement): void {
  const finalText = el.dataset.pfFinal ?? el.textContent ?? "";
  const duration = durationOf(el, 1200);
  const start = performance.now();

  function frame(now: number): void {
    const t = Math.min(1, (now - start) / duration);
    const settled = Math.floor(finalText.length * t);
    el.textContent = finalText
      .split("")
      .map((char, index) => {
        if (index < settled || !/\d/.test(char)) return char;
        return String(Math.floor(Math.random() * 10));
      })
      .join("");
    if (t < 1) window.requestAnimationFrame(frame);
    else el.textContent = finalText;
  }
  window.requestAnimationFrame(frame);
}

function runRing(el: HTMLElement): void {
  const value = Number.parseFloat(el.dataset.pfCount ?? "0");
  const circle = el.querySelector<SVGCircleElement>(".pf-ring__value");
  if (!circle) return;
  const circumference = Number.parseFloat(circle.dataset.circumference ?? "0");
  const clamped = Math.max(0, Math.min(100, value));
  window.requestAnimationFrame(() => {
    circle.style.strokeDashoffset = String(circumference * (1 - clamped / 100));
  });
}

/* ----------------------------- theme morph ------------------------------- */

let themeDefaults: Partial<Record<string, string>> | null = null;

function captureThemeDefaults(): void {
  if (themeDefaults || typeof getComputedStyle !== "function") return;
  const style = getComputedStyle(document.documentElement);
  themeDefaults = {};
  for (const token of Object.values(THEME_TOKENS)) {
    themeDefaults[token] = style.getPropertyValue(token).trim();
  }
}

function applyThemeOverride(override: ThemeOverride | null): void {
  const root = document.documentElement;
  for (const [key, token] of Object.entries(THEME_TOKENS)) {
    const value = override?.[key as keyof ThemeOverride];
    if (value) root.style.setProperty(token, value);
    else if (themeDefaults?.[token]) root.style.setProperty(token, themeDefaults[token]!);
    else root.style.removeProperty(token);
  }
}

function initThemeMorph(root: ParentNode, cleanups: Array<() => void>): void {
  const sections = Array.from(
    root.querySelectorAll<HTMLElement>("[data-pf-theme-override]"),
  );
  if (sections.length === 0) return;
  captureThemeDefaults();

  let current: string | null = null;

  const observer = new IntersectionObserver(
    (entries) => {
      // The most visible intersecting section owns the palette.
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (!visible) return;
      const id = (visible.target as HTMLElement).dataset.pfSectionId ?? "";
      if (id === current) return;
      current = id;

      const raw = (visible.target as HTMLElement).dataset.pfThemeOverride;
      if (!raw) {
        applyThemeOverride(null);
        return;
      }
      try {
        applyThemeOverride(JSON.parse(raw) as ThemeOverride);
      } catch {
        applyThemeOverride(null);
      }
    },
    { threshold: [0.25, 0.5] },
  );

  sections.forEach((section) => observer.observe(section));
  cleanups.push(() => observer.disconnect());
}

/* ------------------------------- init/replay ----------------------------- */

function prepareElement(el: HTMLElement): void {
  // Numbers keep their final value in markup; stash it before animating.
  if (el.dataset.pfCount !== undefined && el.dataset.pfFinal === undefined) {
    el.dataset.pfFinal = el.textContent ?? "";
  }
}

function finishElement(el: HTMLElement): void {
  el.classList.add("pf-in");
  if (el.dataset.pfFinal !== undefined) el.textContent = el.dataset.pfFinal;
  el.querySelectorAll<HTMLElement>("[data-pf-split-char]").forEach((char) => {
    char.classList.add("pf-typed");
  });
}

export function initMotion(
  root: ParentNode = document,
  options: { ignoreIntroSession?: boolean } = {},
): () => void {
  // Claim pf-js here, not only via the bootstrap <script>: React 19 never
  // executes script tags rendered inside client components, so editor canvas,
  // preview and hero demo mounts never ran the markup path — leaving the
  // CSS no-JS gates engaged (intro overlay display:none, entrance motions
  // pinned to final state). initMotion is the single imperative entry every
  // surface calls; the claim is idempotent and exported pages still claim
  // via the inline script before first paint.
  if (typeof document !== "undefined") {
    document.documentElement.classList.add("pf-js");
  }

  const elements = Array.from(
    root.querySelectorAll<HTMLElement>("[data-pf-motion]"),
  ).filter((el) => el.dataset.pfInit !== "1");

  const cleanups: Array<() => void> = [];
  initIntro(root, cleanups, options);
  const reduced = isReduced();
  const scrollTargets: HTMLElement[] = [];

  for (const el of elements) {
    el.dataset.pfInit = "1";
    prepareElement(el);

    const trigger = el.dataset.pfTrigger ?? "scroll";

    if (reduced) {
      finishElement(el);
      continue;
    }

    if (trigger === "load") {
      const delay = Number(el.dataset.pfDelay ?? 0);
      const timer = window.setTimeout(() => activate(el), delay);
      cleanups.push(() => window.clearTimeout(timer));
    } else if (trigger === "hover") {
      if (!window.matchMedia("(hover: hover)").matches) {
        finishElement(el);
        continue;
      }
      const enter = () => activate(el);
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
          activate(entry.target as HTMLElement);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -10% 0px" },
    );
    scrollTargets.forEach((el) => observer.observe(el));
    cleanups.push(() => observer.disconnect());
  }

  initThemeMorph(root, cleanups);

  return () => cleanups.forEach((cleanup) => cleanup());
}

/** Re-runs every animation under `root` (plan §11.6). */
export function replayMotion(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>("[data-pf-motion]").forEach((el) => {
    el.classList.remove("pf-in");
    el.dataset.pfActive = "0";
    // initMotion skips elements marked pf-init=1 — without clearing it the
    // replay re-binds nothing and elements stay hidden forever.
    delete el.dataset.pfInit;
    if (el.dataset.pfFinal !== undefined) el.textContent = el.dataset.pfFinal;
    el.querySelectorAll<HTMLElement>("[data-pf-split-char]").forEach((char) => {
      char.classList.remove("pf-typed");
    });
    const ring = el.querySelector<SVGCircleElement>(".pf-ring__value");
    if (ring && ring.dataset.circumference) {
      ring.style.strokeDashoffset = ring.dataset.circumference;
    }
    const reel = el.querySelector(".pf-odometer");
    if (reel && el.dataset.pfFinal !== undefined) el.textContent = el.dataset.pfFinal!;
  });

  void (root instanceof Element ? root : document.body).getBoundingClientRect();
  initMotion(root);
}

/** Adds `.pf-in` everywhere — used when motion is disabled entirely. */
export function finishMotion(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>("[data-pf-motion]").forEach((el) => finishElement(el));
}

declare global {
  interface Window {
    __pf?: {
      replay?: (root?: ParentNode) => void;
      toggleTheme?: (x?: number, y?: number) => void;
      resetIntro?: () => void;
    };
  }
}

/** View-Transitions theme flip (plan §8.6). Falls back to a direct swap. */
export function toggleTheme(x = window.innerWidth / 2, y = window.innerHeight / 2): void {
  const root = document.documentElement;
  const current = root.dataset.pfThemeMode === "light" ? "dark" : "light";

  root.style.setProperty("--pf-wipe-x", `${Math.round(x)}px`);
  root.style.setProperty("--pf-wipe-y", `${Math.round(y)}px`);

  const apply = () => {
    root.dataset.pfThemeMode = current;
  };

  if (typeof document.startViewTransition === "function" && !isReduced()) {
    void document.startViewTransition(apply);
  } else {
    apply();
  }
}

if (typeof window !== "undefined") {
  window.__pf = window.__pf ?? {};
  window.__pf.replay = (target?: ParentNode) => replayMotion(target ?? document);
  window.__pf.toggleTheme = (x?: number, y?: number) => toggleTheme(x, y);
  window.__pf.resetIntro = () => resetIntroSession();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => initMotion());
  } else {
    initMotion();
  }
}
