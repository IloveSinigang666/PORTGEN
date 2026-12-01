import { readdir, readFile, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import JSZip from "jszip";
import { renderToStaticMarkup } from "react-dom/server";
import type { ReactElement } from "react";
import type { PortfolioDocument } from "@pf/schema";
import { sizeReport, type SizeReport } from "./size";

/**
 * Vite + React + TS project export (plan §13.2).
 *
 * The zip contains a verbatim copy of the renderer and schema sources with
 * workspace imports rewritten to relative paths, a Vite shell, the document
 * as JSON, and a README. `npm i && npm run dev` must work first try.
 */

export interface ReactExport {
  zip: Buffer;
  fileCount: number;
  report: SizeReport;
}

const PKG_ROOT = path.resolve(fileURLToPath(import.meta.url), "..", "..", "..");
const RENDERER_SRC = path.join(PKG_ROOT, "renderer", "src");
const SCHEMA_SRC = path.join(PKG_ROOT, "schema", "src");

const TS_EXTENSIONS = new Set([".ts", ".tsx"]);

async function copyTree(
  sourceDir: string,
  targetDir: string,
  zip: JSZip,
  rewriteImports: (code: string, depth: number) => string,
  depth = 0,
): Promise<number> {
  const entries = await readdir(sourceDir, { withFileTypes: true });
  let count = 0;

  for (const entry of entries) {
    const sourcePath = path.join(sourceDir, entry.name);
    // zip paths are always POSIX — never path.join here on Windows
    const targetPath = `${targetDir}/${entry.name}`;

    if (entry.isDirectory()) {
      count += await copyTree(sourcePath, targetPath, zip, rewriteImports, depth + 1);
      continue;
    }

    if (!TS_EXTENSIONS.has(path.extname(entry.name))) continue;

    const code = await readFile(sourcePath, "utf8");
    zip.file(targetPath, rewriteImports(code, depth));
    count += 1;
  }

  return count;
}

/** Renderer files import the schema package; in the export they're siblings. */
function relativeSchemaImport(depth: number): string {
  return `${"../".repeat(depth + 1)}schema`;
}

export async function exportReact(doc: PortfolioDocument, element: ReactElement): Promise<ReactExport> {
  const zip = new JSZip();
  const root = "portfolio";
  let fileCount = 0;

  // ---- sources with rewritten imports ----
  fileCount += await copyTree(SCHEMA_SRC, `${root}/src/schema`, zip, (code) => code);
  fileCount += await copyTree(RENDERER_SRC, `${root}/src/renderer`, zip, (code, depth) =>
    code.replaceAll("@pf/schema", relativeSchemaImport(depth)),
  );

  // ---- document ----
  zip.file(`${root}/portfolio.json`, JSON.stringify(doc, null, 2));
  fileCount += 1;

  // ---- app shell ----
  zip.file(
    `${root}/src/App.tsx`,
    `import { useMemo } from "react";
import { Document } from "./renderer";
import { migrateDocument } from "./schema";
import rawDoc from "./portfolio.json";

/** Validated on boot — the same schema the app used to build it. */
export function App() {
  const doc = useMemo(() => migrateDocument(rawDoc), []);
  return <Document doc={doc} mode="export" />;
}
`,
  );
  fileCount += 1;

  zip.file(
    `${root}/src/export-runtime.ts`,
    `import { initEffects, initMotion } from "./renderer";

/** Starts motion + effects after the document mounts (same runtime as the HTML export). */
export function startRuntime(): void {
  initMotion(document);
  const host = document.querySelector<HTMLElement>(".pf-document");
  if (host?.dataset.pfEffects) {
    try {
      const effects = JSON.parse(host.dataset.pfEffects) as Parameters<typeof initEffects>[1];
      if (effects) initEffects(document, effects);
    } catch {
      /* effects stay off */
    }
  }
}
`,
  );
  fileCount += 1;

  zip.file(
    `${root}/src/main.tsx`,
    `import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { startRuntime } from "./export-runtime";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

startRuntime();
`,
  );
  fileCount += 1;

  // ---- static shell (theme bg inlined to avoid a flash) ----
  const title = doc.meta.seo.title || doc.meta.name;
  const description = doc.meta.seo.description || `Portfolio of ${doc.meta.name}.`;
  const bg = doc.theme.colors.bg;

  zip.file(
    `${root}/index.html`,
    `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}" />
<style>body{margin:0;background:${bg}}</style>
</head>
<body>
<div id="root"></div>
<script type="module" src="/src/main.tsx"></script>
</body>
</html>
`,
  );
  fileCount += 1;

  zip.file(
    `${root}/package.json`,
    JSON.stringify(
      {
        name: "portfolio",
        private: true,
        version: "1.0.0",
        type: "module",
        scripts: {
          dev: "vite",
          build: "tsc --noEmit && vite build",
          preview: "vite preview",
        },
        dependencies: {
          react: "19.3.1",
          "react-dom": "19.3.1",
          zod: "4.6.7",
        },
        devDependencies: {
          "@types/react": "19.3.3",
          "@types/react-dom": "19.3.0",
          "@vitejs/plugin-react": "6.3.0",
          typescript: "5.9.3",
          vite: "8.4.0",
        },
      },
      null,
      2,
    ),
  );
  fileCount += 1;

  zip.file(
    `${root}/vite.config.ts`,
    `import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
});
`,
  );
  fileCount += 1;

  zip.file(
    `${root}/tsconfig.json`,
    JSON.stringify(
      {
        compilerOptions: {
          target: "ES2022",
          lib: ["ES2022", "DOM", "DOM.Iterable"],
          module: "ESNext",
          moduleResolution: "bundler",
          jsx: "react-jsx",
          strict: true,
          noEmit: true,
          skipLibCheck: true,
          resolveJsonModule: true,
          isolatedModules: true,
          verbatimModuleSyntax: true,
          forceConsistentCasingInFileNames: true,
        },
        include: ["src"],
      },
      null,
      2,
    ),
  );
  fileCount += 1;

  const previewMarkup = renderToStaticMarkup(element);
  zip.file(
    `${root}/README.md`,
    `# ${escapeHtml(title)}

Your portfolio, exported from Portfolio Generator as a Vite + React + TypeScript project.

## Run it

\`\`\`bash
npm install
npm run dev
\`\`\`

Open http://localhost:5173.

## Ship it

\`\`\`bash
npm run build
\`\`\`

Deploy the \`dist/\` folder to Netlify, Vercel, GitHub Pages or any static host.

## Edit it

- \`portfolio.json\` is the whole site: content, theme, motion, intro and effects.
- \`src/renderer/\` is the rendering engine — the same code that powers the
  editor preview. Edit it if you want changes the editor can't express.
- Animation presets are CSS in \`src/renderer/styles/motion.ts\`; the runtime is
  \`src/renderer/motion/runtime.ts\`.

## Notes

- Images are loaded from their original URLs. If an effect needs an image as
  a texture (image displacement), the image host must send CORS headers —
  otherwise the effect falls back to a CSS treatment automatically.
- The intro, motion and theme tokens are all driven by \`portfolio.json\`;
  nothing is hard-coded in the components.
${previewMarkup.includes("pf-intro") ? "- An intro sequence is configured; visitors can always skip it." : ""}
`,
  );
  fileCount += 1;

  const buffer = (await zip.generateAsync({
    type: "nodebuffer",
    compression: "DEFLATE",
    compressionOptions: { level: 6 },
  })) as Buffer;

  // Report against the static preview size (the project itself is a download).
  const report = sizeReport(previewMarkup, doc);

  return { zip: buffer, fileCount, report };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// keep imports honest: stat is used by pathExists consumers (tests, debug)
export async function pathExists(target: string): Promise<boolean> {
  try {
    await stat(target);
    return true;
  } catch {
    return false;
  }
}
