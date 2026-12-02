/**
 * Editor chrome theme (Playful Pro redesign, Phase A).
 *
 * Dark is the default; the user's choice persists in localStorage and the
 * pre-hydration bootstrap script in `app/layout.tsx` applies it to
 * `<html data-theme>` to avoid a flash. The portfolio canvas is unaffected —
 * the renderer styles itself from the document's own theme.
 */

export type EditorTheme = "dark" | "light";

const STORAGE_KEY = "pf-editor-theme";

export function currentTheme(): EditorTheme {
  if (typeof window === "undefined") return "dark";
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "dark" || stored === "light") return stored;
  } catch {
    // storage blocked → media query
  }
  return window.matchMedia?.("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

export function setTheme(theme: EditorTheme): void {
  document.documentElement.dataset.theme = theme;
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // private mode — theme applies for this session only
  }
}

/** Inline bootstrap for <head>: applies the stored theme before paint. */
export const THEME_BOOTSTRAP = `(function(){try{var t=localStorage.getItem("${STORAGE_KEY}");if(t!=="dark"&&t!=="light"){t=window.matchMedia&&window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";}document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme="dark";}})();`;
