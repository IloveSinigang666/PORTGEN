"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Document, initEffects, initMotion } from "@pf/renderer";
import { DEMO_DOCS } from "@/lib/demo-documents";

/**
 * Landing hero demo: the REAL renderer running the real demo document inside
 * a browser-style frame — the product demoing itself.
 *
 * The document renders at a fixed desktop design width, zoomed to fit the
 * frame (same technique as the editor canvas), inside a fixed-height window
 * that slowly pans through the page instead of stretching the hero to the
 * portfolio's full height. The pan pauses on hover and offscreen; reduced-
 * motion visitors get a static top-of-page view (CSS + runtime safety net).
 *
 * Content mounts client-side only: the demo document bakes module-scope
 * section UUIDs into its markup, so an SSR'd copy could never match the
 * client render (hydration mismatch on every load).
 */

const DESIGN_WIDTH = 1280;
const DOC = DEMO_DOCS.demo!;

export function HeroDemo() {
  const frameRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  // 0 until the frame width is measured → SSR/first paint shows a placeholder.
  const [zoom, setZoom] = useState(0);
  const [panDistance, setPanDistance] = useState(0);
  const [hovering, setHovering] = useState(false);
  const [inView, setInView] = useState(true);

  // Frame width → zoom. Width-only, so it runs before the content exists and
  // keeps tracking resizes afterwards.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const updateZoom = () => {
      const width = frame.clientWidth;
      if (width > 0) setZoom(width / DESIGN_WIDTH);
    };
    updateZoom();
    const ro = new ResizeObserver(updateZoom);
    ro.observe(frame);
    return () => ro.disconnect();
  }, []);

  const ready = zoom > 0;

  // Once the content is mounted: start the renderer runtimes, measure the pan
  // distance (visual px of the zoomed document minus the frame), and track
  // viewport visibility.
  useEffect(() => {
    if (!ready) return;
    const frame = frameRef.current;
    const content = contentRef.current;
    if (!frame || !content) return;

    const cleanupMotion = initMotion(frame);
    const cleanupEffects = initEffects(frame, DOC.effects);

    const measure = () => {
      const distance =
        content.getBoundingClientRect().height - frame.clientHeight;
      setPanDistance((prev) =>
        Math.abs(prev - distance) > 1 ? Math.max(0, distance) : prev,
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(content);

    const io = new IntersectionObserver((entries) => {
      const entry = entries[entries.length - 1];
      if (entry) setInView(entry.isIntersecting);
    });
    io.observe(frame);

    return () => {
      cleanupMotion();
      cleanupEffects();
      ro.disconnect();
      io.disconnect();
    };
  }, [ready]);

  const playState = hovering || !inView ? "paused" : "running";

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
      <div
        ref={frameRef}
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
        className="relative h-[420px] overflow-hidden bg-black sm:h-[520px] lg:h-[600px]"
      >
        {ready ? (
          <div
            className="pf-demo-pan"
            style={
              {
                "--pf-demo-scroll": `${panDistance}px`,
                animationPlayState: playState,
              } as CSSProperties
            }
          >
            <div
              ref={contentRef}
              className="bg-black"
              style={{ width: DESIGN_WIDTH, zoom }}
            >
              <Document doc={DOC} mode="export" />
            </div>
          </div>
        ) : (
          <div className="flex h-full items-center justify-center" aria-hidden="true">
            <div className="h-2 w-40 animate-pulse rounded-full bg-white/10" />
          </div>
        )}
      </div>
    </div>
  );
}
