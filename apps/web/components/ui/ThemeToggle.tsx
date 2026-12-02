"use client";

import { useEffect, useState } from "react";
import { currentTheme, setTheme, type EditorTheme } from "@/lib/theme";
import { IconButton } from "./IconButton";

/**
 * Editor chrome theme toggle (Phase A): dark default, persisted choice.
 * Starts null and reads after mount so SSR markup stays stable.
 */
export function ThemeToggle() {
  const [theme, setThemeState] = useState<EditorTheme>("dark");

  useEffect(() => {
    setThemeState(currentTheme());
  }, []);

  function toggle(): void {
    const next: EditorTheme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    setThemeState(next);
  }

  return (
    <IconButton label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`} onClick={toggle}>
      {theme === "dark" ? (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4.5" />
          <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8" />
        </svg>
      ) : (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
        </svg>
      )}
    </IconButton>
  );
}
