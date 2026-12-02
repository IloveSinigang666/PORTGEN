"use client";

import { useEffect, useRef } from "react";
import { Document, initEffects, initMotion } from "@pf/renderer";
import { DEMO_DOCS } from "@/lib/demo-documents";

/**
 * Landing hero demo (Phase 6): the REAL renderer running the real demo
 * document inside a browser-style frame — the product demoing itself.
 * Reduced-motion visitors get the static final state (runtime safety net).
 */
export function HeroDemo() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    const cleanupMotion = initMotion(host);
    const cleanupEffects = initEffects(host, DEMO_DOCS.demo!.effects);
    return () => {
      cleanupMotion();
      cleanupEffects();
    };
  }, []);

  return (
    <div className="overflow-hidden rounded-2xl border border-line shadow-2xl">
      <div className="flex items-center gap-2 border-b border-line bg-panel px-3 py-2">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
        </span>
        <span
          aria-hidden="true"
          className="ml-1 flex-1 truncate rounded-md bg-card px-2.5 py-1 text-[11px] text-fg-faint"
        >
          yourname.com — built with Portfolio Generator
        </span>
      </div>
      <div ref={ref} className="bg-black" style={{ zoom: 0.55 }}>
        <Document doc={DEMO_DOCS.demo!} mode="export" />
      </div>
    </div>
  );
}
