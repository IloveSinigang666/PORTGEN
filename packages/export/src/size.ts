import { gzipSync } from "node:zlib";
import type { PortfolioDocument } from "@pf/schema";

/** Size budgets (plan §13.3), gzipped. */
export const BUDGETS = {
  plainKb: 60,
  withEffectsKb: 250,
  warnKb: 400,
};

export interface ExportWarning {
  level: "info" | "warn";
  message: string;
}

export function gzipSize(bytes: string | Uint8Array): number {
  return gzipSync(typeof bytes === "string" ? Buffer.from(bytes, "utf8") : bytes).length;
}

export function formatKb(bytes: number): string {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

const CORS_FRIENDLY_HOSTS = ["picsum.photos", "images.unsplash.com", "images.pexels.com", "raw.githubusercontent.com", "i.imgur.com"];

/**
 * Static export warnings (plan §13.3): actionable, not decorative.
 */
export function collectWarnings(doc: PortfolioDocument): ExportWarning[] {
  const warnings: ExportWarning[] = [];

  const heavy = doc.effects.items.filter(
    (item) => item.effect !== "tilt-cards" && item.effect !== "cursor-trail",
  );
  if (heavy.length > doc.effects.maxConcurrent) {
    warnings.push({
      level: "warn",
      message: `${heavy.length} heavy effects on one page — only the first ${doc.effects.maxConcurrent} mount; the rest use their CSS fallback.`,
    });
  }

  const crossOriginImages = new Set<string>();
  for (const section of doc.sections) {
    if (section.type === "projects") {
      for (const item of section.content.items) {
        if (item.image?.startsWith("http")) crossOriginImages.add(item.image);
      }
    }
    if (section.type === "about" && section.content.image?.startsWith("http")) {
      crossOriginImages.add(section.content.image);
    }
  }

  const unknownHosts = [...crossOriginImages]
    .map((url) => {
      try {
        return new URL(url).hostname;
      } catch {
        return null;
      }
    })
    .filter((host): host is string => Boolean(host))
    .filter((host) => !CORS_FRIENDLY_HOSTS.some((known) => host === known || host.endsWith(`.${known}`)));

  if (unknownHosts.length > 0 && doc.effects.items.some((item) => item.effect === "image-displacement")) {
    warnings.push({
      level: "warn",
      message: `Image displacement may be disabled: ${unknownHosts[0]}${unknownHosts.length > 1 ? ` (+${unknownHosts.length - 1} more)` : ""} doesn't send CORS headers. Use the image proxy URL or a CORS-friendly host.`,
    });
  }

  if (doc.intro.enabled && doc.intro.preset === "gate") {
    warnings.push({
      level: "info",
      message: "A gated intro pauses visitors until they click Enter — great for audio, risky for conversions.",
    });
  }

  return warnings;
}

export interface SizeReport {
  totalBytes: number;
  budgetKb: number;
  withinBudget: boolean;
  summary: string;
  warnings: ExportWarning[];
}

export function sizeReport(html: string, doc: PortfolioDocument): SizeReport {
  const totalBytes = gzipSize(html);
  const hasEffects = doc.effects.items.length > 0;
  const budgetKb = hasEffects ? BUDGETS.withEffectsKb : BUDGETS.plainKb;

  return {
    totalBytes,
    budgetKb,
    withinBudget: totalBytes <= budgetKb * 1024,
    summary: `${formatKb(totalBytes)} gzipped (budget ${budgetKb} KB${hasEffects ? " with effects" : ""})`,
    warnings: collectWarnings(doc),
  };
}
