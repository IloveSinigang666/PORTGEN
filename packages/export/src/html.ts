import { renderToStaticMarkup } from "react-dom/server";
import type { ReactElement } from "react";
import {
  googleFontsHref,
  themeFontKeys,
  themeToCss,
  type PortfolioDocument,
} from "@pf/schema";
import {
  BASE_CSS,
  COMPONENTS_CSS,
  EFFECTS_CSS,
  INTRO_CSS,
  MOTION_CSS,
  TOKEN_DEFAULTS_CSS,
  TOKEN_PROPERTIES_CSS,
} from "@pf/renderer";
import { runtimeBundle } from "./bundle";
import { sizeReport, type SizeReport } from "./size";

/**
 * Single-file HTML export (plan §13.1): the exact preview markup via
 * `renderToStaticMarkup`, wrapped in a shell with the stylesheet, theme
 * tokens, fonts and the bundled runtime inlined. No external CSS/JS.
 */

export interface HtmlExport {
  html: string;
  report: SizeReport;
}

export async function exportHtml(doc: PortfolioDocument, element: ReactElement): Promise<HtmlExport> {
  // The shell below owns CSS and font loading, so strip the copies the
  // renderer injected into the markup (plan §13.1: inlined exactly once).
  const markup = renderToStaticMarkup(element)
    .replace(/<style data-pf-styles[^>]*>[\s\S]*?<\/style>/, "")
    .replace(/<link rel="preconnect"[^>]*>\n?/g, "")
    .replace(/<link rel="stylesheet"[^>]*>\n?/g, "");
  const runtime = await runtimeBundle();
  const fontsHref = googleFontsHref(themeFontKeys(doc.theme));
  const title = doc.meta.seo.title || `${doc.meta.name}${doc.meta.role ? ` — ${doc.meta.role}` : ""}`;
  const description =
    doc.meta.seo.description || doc.meta.tagline || `Portfolio of ${doc.meta.name}.`;

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}" />
<meta property="og:title" content="${escapeHtml(title)}" />
<meta property="og:description" content="${escapeHtml(description)}" />
<meta property="og:type" content="profile" />
${fontsHref ? `<link rel="preconnect" href="https://fonts.googleapis.com" />\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />\n<link rel="stylesheet" href="${fontsHref}" />\n` : ""}<style>
${TOKEN_PROPERTIES_CSS}
${TOKEN_DEFAULTS_CSS}
${BASE_CSS}
${COMPONENTS_CSS}
${MOTION_CSS}
${INTRO_CSS}
${EFFECTS_CSS}
${themeToCss(doc.theme)}
</style>
<noscript><style>#pf-intro{display:none!important}</style></noscript>
</head>
<body>
${markup}
<script>
${runtime}
</script>
</body>
</html>`;

  return { html, report: sizeReport(html, doc) };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
