# Portfolio Generator

A web app for building, animating and **exporting** a personal portfolio.
Edit typed sections, pick a theme, attach motion presets and a loading
sequence — then export a single self-contained HTML file or a Vite + React
project.

The full implementation plan lives in [`PORTFOLIO-GENERATOR-PLAN.md`](./PORTFOLIO-GENERATOR-PLAN.md).

## Status

**All phases implemented (Phase 0–7).** Monorepo, document schema, Supabase
migrations + auth, editor shell with autosave/undo/conflict handling, the full
motion registry (32 presets), intro sequences — including WebGL shader-reveal and particle-assemble —
six heavy effects with fallbacks, and both export targets (single HTML file
and a Vite + React project zip).

Live demos (no auth needed): `/p/demo` (minimal template) and `/p/intro`
(intro sequence + theme morph + effects). The landing hero is a live renderer
demo too.

What still needs a human: deploy the frontend (Vercel) with the Supabase env
vars — accounts, cloud saves and exports work locally today.

## Structure

```
apps/web          Next.js 16 app (editor, dashboard, auth, export API)
packages/schema   @pf/schema      PortfolioDocument — Zod schemas, tokens, migrations
packages/renderer @pf/renderer    the only visual implementation (Phase 1+)
packages/templates @pf/templates  starter documents (Phase 1+)
packages/export   @pf/export      HTML + React project export (Phase 6)
supabase/         SQL migrations and setup notes
```

`PortfolioDocument` (JSON) is the product: the editor writes it, Supabase
stores it, the preview renders it, and both exports are two different
serialisations of it.

## Requirements

- Node.js ≥ 22
- pnpm ≥ 10 (`npm install -g pnpm`)
- A Supabase project (see [`supabase/README.md`](./supabase/README.md)) — the app
  runs and renders without one, showing a setup card instead.

## Getting started

```bash
pnpm install

# database (once your project exists)
supabase link --project-ref <ref>
supabase db push

# environment
cp apps/web/.env.example apps/web/.env.local
#   → paste NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

pnpm dev        # apps/web on http://localhost:3000
```

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | dev servers via Turborepo |
| `pnpm build` | production build |
| `pnpm typecheck` | `tsc --noEmit` in every package |
| `pnpm test` | vitest suites (schema round-trips, migrations, tokens) |
| `pnpm lint` | ESLint, including the renderer boundary rules (R1/R2/R5) |

## Architecture rules (do not break these)

These are load-bearing for the dual-export promise — full rationale in the
plan, §3.

1. `@pf/renderer` imports only React and its own files.
2. The renderer uses hand-written CSS; Tailwind is for editor chrome only.
3. Renderer animation is CSS keyframes + a vanilla runtime, never a JS
   animation library.
4. Theme values are `--pf-*` CSS custom properties.
5. Documents reference animation presets by ID, never raw CSS.
