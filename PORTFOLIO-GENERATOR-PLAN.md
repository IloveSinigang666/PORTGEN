# Portfolio Generator — Implementation Plan

**Status:** Implemented (Phases 0–7) · **Date:** 2026-12-02 · **Scope:** MVP
**Working name:** Portfolio Generator (`pf` is the CSS namespace prefix throughout)

**Implementation notes (deviations discovered while building — plan stays authoritative for rationale):**
- Next 16 renames `middleware.ts` → `proxy.ts` (exported `proxy` function).
- TypeScript pinned to 5.9.3: the TS 7 native port is outside `typescript-eslint`'s supported range.
- Renderer CSS lives as TypeScript template literals (`renderer/src/styles/*.ts`), not `.css` files —
  byte-identical CSS for preview and both exports with zero bundler magic.
- The intro overlay is *hidden* after reveal, never removed from the DOM (React-safe in the editor).
- `@pf/export` is prebuilt to CJS (`dist/index.cjs`) and loaded via `createRequire`
  (`apps/web/lib/export-bridge.ts`) because Next forbids `react-dom/server` in its bundle.
- Phase-5 intro presets `shader-reveal` / `particle-assemble` fall back to the minimal fade;
  `noise-dissolve` (a Phase-5 effect) covers the shader path.

---

## 1. Product summary

A web app where a user builds a personal portfolio by editing typed sections, choosing a theme, and
attaching animation presets — then exports working code.

The product is built around one artefact: **`PortfolioDocument`**, a versioned JSON object.

```
                    ┌─────────────────┐
                    │  PortfolioDocument (JSON)  │
                    └────────┬────────┘
                             │
                   ┌─────────┴─────────┐
                   ▼                   ▼
           ┌───────────────┐   ┌────────────────┐
           │  Renderer     │   │  Renderer      │
           │  (editor)     │   │  (export)      │
           │  chrome on    │   │  clean markup  │
           └───────┬───────┘   └───────┬────────┘
                   │                   │
           ┌───────▼───────┐   ┌───────▼────────────────────┐
           │ Live preview  │   │ Static HTML  |  Vite+React │
           └───────────────┘   └────────────────────────────┘
```

**Invariant:** the editor never has its own visual implementation. If the preview looks a certain
way, the export looks that way, because both render the same components with the same stylesheet.

---

## 2. Goals and non-goals

### Goals

| # | Goal |
|---|---|
| G1 | Edit content across 6 typed section types with layout presets. |
| G2 | Theme editing via curated tokens (colours, fonts, radius, spacing, dark mode). |
| G3 | ~30 CSS animation presets for text, numbers, blocks and theme, usable on load or scroll. |
| G4 | A configurable **intro/preloader sequence** (9 presets) that is safe by default. |
| G5 | 6 heavy effects (WebGL/canvas): shader gradient, particles, noise dissolve, cursor trail, 3D tilt, image displacement. |
| G6 | Export a **single self-contained HTML file** and a **Vite + React + TS project**. |
| G7 | Accounts with cloud saves, autosave, version history, public portfolio hosting. |
| G8 | /p/[slug] serves the same output as the HTML export. |

### Non-goals (v1)

- Freeform drag-and-drop / absolute positioning.
- Arbitrary user CSS or custom HTML (breaks the React export).
- Image uploads (URL-based images + proxy only; Supabase Storage is post-MVP).
- AI generation (guided wizard only; AI is a later "fill the JSON" function).
- Multi-page portfolios, blogs, i18n, e-commerce.
- Plugin system.

### Explicitly allowed tech debt

- Single-locale (English) UI strings.
- No real-time collaboration.
- Templates are hand-authored JSON, not a visual template builder.

---

## 3. Core architectural rules

These rules are non-negotiable; violating them breaks the dual-export promise.

| # | Rule | Reason |
|---|---|---|
| R1 | `packages/renderer` may import **only React** and its own files. | It must run in the Next app, inside a Vite export, and in `renderToStaticMarkup`. |
| R2 | The renderer uses **hand-written CSS** (`renderer/styles/*.css`), never Tailwind classes. | The exported HTML needs a canonical stylesheet; Tailwind output is not guaranteed stable. |
| R3 | Tailwind is allowed **only** in `apps/web` editor chrome. | Keeps product styling and portable styling from bleeding into each other. |
| R4 | All renderer class names are prefixed `pf-`. | Exported HTML may be embedded anywhere. |
| R5 | Animation = CSS keyframes + named `data-pf-*` attributes + a ~3 KB vanilla runtime. **No `motion`/framer-motion in the renderer.** | Exporting React motion would require React at runtime in the HTML export. |
| R6 | Theme values are CSS custom properties on `:root`. | Powers theming, dark mode, and scroll morphing in both targets. |
| R7 | Motion is referenced by **preset ID**, never raw CSS. | Keeps exports small, consistent, and forward-compatible. |
| R8 | The renderer output is **deterministic** (no `Math.random()`, no `Date.now()` in render). | Required for SSR/hydration parity and snapshot tests. |
| R9 | All heavy effects are plain TS modules with a uniform `mount/destroy` interface. | Works identically in both export targets. |
| R10 | Only one WebGL context is alive at a time. | Mobile browsers drop contexts at ~8–16; state must not depend on two. |

---

## 4. Stack (pinned)

| Concern | Package | Version | Notes |
|---|---|---|---|
| Framework | `next` | 16.4.6 | App Router; server components for export routes |
| UI runtime | `react` / `react-dom` | 19.3.1 | |
| Editor styling | `tailwindcss` | 4.3.5 | CSS-first config, no `tailwind.config.js` needed |
| Language | `typescript` | 5.9.3 | Pinned to the 5.x line: the TS 7 native port sits outside `typescript-eslint`'s supported range (<6.1) |
| Validation | `zod` | 4.6.7 | Document schema + API boundaries |
| Editor state | `zustand` | 5.1.0 | With `temporal`-style snapshot undo (hand-rolled, see §11.3) |
| Editor motion | `motion` | 14.14.0 | Editor chrome only (R5) |
| Drag & drop | `@dnd-kit/core` 6.3.1, `@dnd-kit/sortable` 10.0.0 | Editor section list |
| Auth/DB | `@supabase/supabase-js` 2.120.0, `@supabase/ssr` 0.12.7 | |
| Zip | `jszip` 3.10.2 | React project export |
| Export target | `vite` | 8.4.0 | Version baked into the React export template |
| Tests | `vitest`, `@playwright/test`, `@axe-core/playwright` | latest at install time |

**Deliberately absent:** three.js (size), GSAP (licensing + no CSS-native story), Lottie (heavy
runtime), Tailwind inside renderer (R2).

---

## 5. Repository structure

```
portfolio-generator/
├── apps/
│   └── web/
│       ├── app/
│       │   ├── layout.tsx
│       │   ├── page.tsx                     # marketing home
│       │   ├── login/page.tsx
│       │   ├── auth/callback/route.ts
│       │   ├── dashboard/page.tsx
│       │   ├── editor/[id]/page.tsx
│       │   ├── p/[slug]/page.tsx            # hosted public portfolio
│       │   └── api/
│       │       ├── export/html/route.ts
│       │       ├── export/react/route.ts
│       │       ├── img/route.ts             # CORS image proxy for textures
│       │       └── portfolios/[id]/publish/route.ts
│       ├── components/editor/
│       │   ├── EditorShell.tsx
│       │   ├── TopBar.tsx
│       │   ├── SectionList.tsx
│       │   ├── Canvas.tsx
│       │   ├── DeviceFrame.tsx
│       │   ├── Inspector.tsx
│       │   ├── tabs/{ContentTab,StyleTab,MotionTab,IntroTab}.tsx
│       │   ├── pickers/{ThemePicker,MotionPicker,LayoutPicker,FontPicker}.tsx
│       │   ├── ExportDialog.tsx
│       │   └── ReplayButton.tsx
│       ├── lib/
│       │   ├── supabase/{client,server,auth}.ts
│       │   ├── store/editor.ts              # zustand
│       │   ├── store/history.ts
│       │   └── autosave.ts
│       ├── styles/editor.css
│       ├── proxy.ts
│       └── package.json
│
├── packages/
│   ├── schema/                              # @pf/schema
│   │   ├── src/
│   │   │   ├── document.ts                  # PortfolioDocument + zod
│   │   │   ├── theme.ts
│   │   │   ├── motion.ts                    # preset IDs union
│   │   │   ├── intro.ts
│   │   │   ├── effects.ts
│   │   │   ├── sections/*.ts                # per-section content schemas
│   │   │   ├── slots.ts                     # slot enums per section type
│   │   │   ├── defaults.ts                  # createEmptyDocument(), createSection()
│   │   │   └── migrate.ts                   # version migrations
│   │   └── package.json
│   │
│   ├── renderer/                            # @pf/renderer  — R1 applies
│   │   ├── src/
│   │   │   ├── Document.tsx                 # top-level: intro + sections + runtime
│   │   │   ├── SectionSwitch.tsx
│   │   │   ├── sections/{Hero,About,Projects,Skills,Experience,Contact}.tsx
│   │   │   ├── layouts/                     # per-section layout variants
│   │   │   ├── intro/{Intro,presets/*}.tsx
│   │   │   ├── motion/
│   │   │   │   ├── registry.ts              # preset catalogue (data)
│   │   │   │   ├── runtime.ts               # vanilla, bundled into exports
│   │   │   │   └── split.ts                 # text splitting at build time
│   │   │   ├── effects/
│   │   │   │   ├── index.ts                 # capability detect + mount all
│   │   │   │   ├── types.ts                 # EffectModule interface
│   │   │   │   ├── webgl/context.ts         # shared GL bootstrap (R10)
│   │   │   │   ├── shader-gradient.ts
│   │   │   │   ├── particle-constellation.ts
│   │   │   │   ├── noise-dissolve.ts
│   │   │   │   ├── cursor-trail.ts
│   │   │   │   ├── tilt-cards.ts
│   │   │   │   └── image-displacement.ts
│   │   │   └── styles/{base,tokens,layout,components,motion,effects}.css
│   │   └── package.json
│   │
│   ├── templates/                           # @pf/templates
│   │   └── src/{minimal,editorial,playful}.ts   # PortfolioDocument JSON
│   │
│   └── export/                              # @pf/export
│       └── src/
│           ├── html.ts                      # renderToStaticMarkup → single file
│           ├── react.ts                     # build zip in memory
│           ├── assets.ts                    # inline css/js/shaders
│           └── size.ts                      # budget reporting
│
├── supabase/
│   └── migrations/
│       ├── 0001_init.sql
│       └── 0002_policies.sql
│
├── tests/
│   ├── e2e/{editor,export,a11y}.spec.ts
│   └── unit/{schema,motion,export}.test.ts
│
└── turbo.json / pnpm-workspace.yaml
```

Tooling: **pnpm workspaces + Turborepo**. Renderer/schema are consumed as workspace packages so the
Next app and the export bundler share the exact same source.

---

## 6. The `PortfolioDocument` schema

### 6.1 Top level

```ts
// packages/schema/src/document.ts
import { z } from "zod";

export const DOCUMENT_VERSION = 1;

export const PortfolioDocument = z.object({
  version: z.literal(DOCUMENT_VERSION),
  meta: MetaSchema,
  theme: ThemeSchema,
  motion: MotionDefaultsSchema,
  intro: IntroSchema,
  effects: EffectsSchema,
  sections: z.array(SectionSchema).min(1).max(40),   // soft cap 40
});

export type PortfolioDocument = z.infer<typeof PortfolioDocument>;
```

### 6.2 `meta`

```ts
export const MetaSchema = z.object({
  name: z.string().max(80),
  role: z.string().max(120),
  tagline: z.string().max(240),
  location: z.string().max(120).optional(),
  email: z.string().email().optional(),
  avatar: z.string().url().optional(),
  socials: z.array(z.object({
    label: z.enum(["GitHub","LinkedIn","X","Dribbble","Behance","Website","Email"]),
    url: z.string().url(),
  })).max(8),
  seo: z.object({
    title: z.string().max(70),
    description: z.string().max(160),
  }),
  favicon: z.enum(["auto","initial","emoji"]).default("initial"),
});
```

### 6.3 `theme`

```ts
export const ThemeSchema = z.object({
  mode: z.enum(["light","dark","auto"]).default("dark"),
  colors: z.object({
    bg: z.string(), fg: z.string(), muted: z.string(),
    surface: z.string(), border: z.string(),
    accent: z.string(), accent2: z.string(),
  }),
  fonts: z.object({
    display: z.enum(FONT_KEYS),   // curated list, see §7.4
    body: z.enum(FONT_KEYS),
    mono: z.enum(FONT_KEYS),
  }),
  radius: z.number().min(0).max(32).default(12),
  space: z.enum(["compact","normal","airy"]).default("normal"),
  maxWidth: z.number().min(720).max(1440).default(1120),
  headingScale: z.number().min(0.9).max(1.4).default(1),
});
```

`FONT_KEYS` is a curated enum (≈10 Google Fonts + 3 system stacks). **Never a free-text font field** —
it would break the export guarantee and bloat the CSS.

### 6.4 `motion` (document-level defaults)

```ts
export const MotionDefaultsSchema = z.object({
  intensity: z.enum(["off","subtle","bold"]).default("subtle"),
  easing: z.enum(["linear","ease-out","expo-out","spring"]).default("expo-out"),
  respectReducedMotion: z.boolean().default(true),
  replayOnNavigate: z.boolean().default(true),
});
```

### 6.5 `intro`

```ts
export const IntroSchema = z.object({
  enabled: z.boolean().default(true),
  preset: IntroPresetSchema.default("counter-curtain"),
  minDuration: z.number().min(0).max(2500).default(1500),
  maxDuration: z.number().min(800).max(4000).default(3000),
  waitForAssets: z.boolean().default(true),
  show: z.enum(["always","session"]).default("session"),
  skippable: z.boolean().default(true),
  background: z.enum(["theme","gradient","shader"]).default("theme"),
  gate: z.object({ label: z.string().max(24) }).optional(),
  audio: z.string().url().optional(),      // only meaningful with gate
});
```

Constraints enforced in the schema (not just UI):
`maxDuration >= minDuration`, `preset === "gate"` requires `gate`, `audio` requires `gate`.

### 6.6 `effects`

```ts
export const EffectsSchema = z.object({
  quality: z.enum(["full","eco","off"]).default("full"),
  maxConcurrent: z.number().min(1).max(3).default(2),
  respectReducedMotion: z.boolean().default(true),
  items: z.array(z.object({
    id: z.string(),                      // stable section/slot reference
    effect: z.enum(EFFECT_IDS),
    target: z.string(),                  // slot or "section"
    options: z.record(z.unknown()).default({}),
  })).max(6),
});
```

### 6.7 `sections`

```ts
const Base = z.object({
  id: z.string().uuid(),
  type: z.enum(SECTION_TYPES),
  layout: z.string(),                    // validated per type
  visible: z.boolean().default(true),
  motions: z.array(MotionRefSchema).max(6).default([]),
  themeOverride: z.object({
    bg: z.string().optional(), fg: z.string().optional(),
    accent: z.string().optional(), surface: z.string().optional(),
  }).optional(),
});

export const MotionRefSchema = z.object({
  preset: MotionPresetId,
  target: z.string(),                    // must be in SLOTS[type]
  trigger: z.enum(["load","scroll","hover"]).default("scroll"),
  delay: z.number().min(0).max(2000).default(0),
  duration: z.number().min(100).max(3000).default(700),
  easing: z.enum(["linear","ease-out","expo-out","spring"]).optional(),
  stagger: z.number().min(0).max(200).optional(),
  repeat: z.enum(["none","loop"]).default("none"),
});
```

Per-type content schemas:

| Type | Key content fields | Layouts |
|---|---|---|
| `hero` | headline, subhead, ctas[], avatar, background | `centered`, `split-left`, `split-right`, `asymmetric`, `full-bleed` |
| `about` | heading, body (markdown-lite), highlights[], image | `split`, `stacked`, `two-col` |
| `projects` | heading, items[{title, description, image, tags[], links[]}] | `grid-3`, `grid-2`, `list`, `bento`, `masonry` |
| `skills` | heading, groups[{label, items[]}] | `chips`, `bars`, `grid` |
| `experience` | heading, items[{role, org, start, end, bullets[]}] | `timeline`, `compact` |
| `contact` | heading, blurb, email, socials, form(bool) | `centered`, `split` |

"markdown-lite" = a hand-rolled parser for `**bold**`, `*italic*`, `[text](url)`, `- lists`,
`\n\n` paragraphs. No HTML passthrough (R6 in the security sense), no library.

### 6.8 Versioning

- `migrate.ts` exposes `migrate(raw): PortfolioDocument` and runs on every read (DB, import, template).
- Rule: **adding** a preset/section/effect is backward compatible (no version bump). Changing the
  meaning of an existing field requires a version bump + migration function.
- Zod `.catch()`/`.default()` used at the boundary so old documents don't hard-fail the editor.

---

## 7. Renderer

### 7.1 Component contract

```tsx
export interface SectionProps<T> {
  section: T;
  doc: PortfolioDocument;
  mode: "preview" | "export";
  slotProps: SlotHelper;     // adds data-pf-motion for a given slot name
}
```

`mode` exists for exactly two reasons: (a) the preview mounts the runtime with
`observe: true`, the export ships a static `data-*` payload; (b) the preview may show empty-state
hints in the editor. **No visual differences otherwise.**

### 7.2 Stylesheet composition

```
base.css      reset + typography + utilities
tokens.css    :root { --pf-* } emitted from doc.theme
layout.css    section shells, container, spacing scale
components.css section internals
motion.css    every preset's keyframes + classes
effects.css   canvas/overlay positioning + fallbacks
```

`tokens.css` is **generated** at render time (a `<style>` element in the export, a `<style>` tag in
the preview) from `doc.theme`, with static `:root` defaults so the page is never unstyled.

Font loading: `<link rel="preconnect">` + `fonts.googleapis.com` `<link>` with `display=swap` and a
system fallback stack. Not embedded (embedding 3 font families would add ~300 KB to the single-file
export). Offline-capable exports are explicitly out of scope; documented in the export README.

### 7.3 Animatable tokens (`@property`)

For the scroll theme-morph and the switch wipe to actually interpolate, colour tokens must be
registered:

```css
@property --pf-color-bg     { syntax: "<color>"; inherits: true; initial-value: #0b0b0f; }
@property --pf-color-fg     { syntax: "<color>"; inherits: true; initial-value: #f5f5f7; }
/* … one per colour token … */
```

Fallback when `@property` is unsupported: the runtime swaps values directly (no interpolation). The
page still works; it just snaps instead of morphing.

### 7.4 Slot maps

Slot targeting must be an enum per section type, not free text:

```ts
export const SLOTS = {
  hero:      ["headline","subhead","cta","avatar","background"] as const,
  about:     ["heading","body","image"] as const,
  projects:  ["heading","card","cardImage","cardTitle","cardTag"] as const,
  skills:    ["heading","group","chip","bar"] as const,
  experience:["heading","item","company","bullet"] as const,
  contact:   ["heading","blurb","email","social"] as const,
  document:  ["intro","nav","footer"] as const,
} satisfies Record<string, readonly string[]>;
```

The MotionPicker only offers presets whose `appliesTo` intersects the selected slot kind. This is
what prevents "marquee on the contact email" nonsense.

---

## 8. Motion system

### 8.1 Markup protocol

Nothing about motion is stored in CSS class names the user can edit. Everything goes through data
attributes:

```html
<h1 class="pf-hero__title"
    data-pf-motion="split-stagger"
    data-pf-trigger="load"
    data-pf-delay="120"
    data-pf-duration="900"
    data-pf-easing="expo-out"
    data-pf-stagger="28">
  <span style="--pf-i:0">T</span><span style="--pf-i:1">r</span>…
</h1>
```

For text-split presets the renderer emits the spans at build time, so **no JS is needed** for the
structure — only `.pf-in` toggling, and even that is CSS-animatable via `animation-play-state`.

Stagger is pure CSS: `animation-delay: calc(var(--pf-i) * var(--pf-stagger) * 1ms)`.

Accessibility for split text:

```html
<h1 aria-label="Tristan Vance, Frontend Engineer">
  <span aria-hidden="true">…split spans…</span>
</h1>
```

### 8.2 Preset registry

```ts
export interface MotionPreset {
  id: MotionPresetId;
  label: string;
  category: "entrance" | "text" | "emphasis" | "number" | "theme";
  appliesTo: SlotKind[];
  requiresJs: boolean;        // affects the "works without JS" badge
  cssClass: string;
  defaults: Partial<MotionRef>;
  params?: Array<{ key: string; label: string; type: "number"|"select"; options?: string[] }>;
}
```

The registry is a plain array; the picker, the runtime and the export all read from it. Adding a
preset = one CSS block + one registry entry. No document migration.

### 8.3 Preset catalogue (v1 target: ~30)

**Entrance / block**

| ID | Notes | JS |
|---|---|---|
| `fade-in` | opacity only | no |
| `fade-up` | + 16px translate | no |
| `fade-down` | | no |
| `fade-left` | | no |
| `fade-right` | | no |
| `blur-in` | `filter: blur(12px)` → 0 | no |
| `scale-in` | 0.96 → 1 | no |
| `clip-wipe` | `clip-path` inset animation | no |
| `line-mask` | per-line `overflow:hidden` + translate | no |

**Text**

| ID | Notes | JS |
|---|---|---|
| `typewriter` | width steps + caret; caret CSS-only | partial |
| `split-stagger` | chars or words | no |
| `word-stagger` | | no |
| `wave` | per-char sine delay | no |
| `blur-stagger` | blur + fade per char | no |
| `scramble` | cycles random glyphs, settles | yes |
| `gradient-shimmer` | background-clip:text + moving gradient | no |
| `shine-sweep` | one-off highlight pass | no |
| `underline-draw` | scaleX from 0 | no |
| `glow-pulse` | repeated text-shadow | no |
| `hue-cycle` | `filter: hue-rotate` loop | no |
| `marquee` | duplicate content + translate loop | no |
| `glitch-rgb` | two offset pseudo-elements | no |

**Number** (see §8.5)

| ID | Notes | JS |
|---|---|---|
| `count-up` | with format options | yes |
| `count-down` | | yes |
| `odometer` | per-digit rolling columns | yes |
| `digit-scramble` | digits spin then land | yes |
| `progress-ring` | SVG stroke-dashoffset | yes |
| `bar-fill` | width 0 → value | no |
| `stats-stagger` | group wrapper, staggers children | no |

**Theme**

| ID | Notes | JS |
|---|---|---|
| `theme-wipe` | View Transitions circle from the toggle | yes |
| `theme-scroll-morph` | per-section palette interpolation | yes |
| `theme-gradient-bg` | animated multi-stop gradient | no |

### 8.4 Runtime (`motion/runtime.ts`)

Vanilla, IIFE-bundled for export, ~3 KB min. Responsibilities:

1. On `DOMContentLoaded` (or as a mount effect in preview), scan `[data-pf-motion]`.
2. For `trigger="load"` → add `.pf-in` after `delay` (staggered via `requestAnimationFrame` batch).
3. For `trigger="scroll"` → single shared `IntersectionObserver` (`threshold: 0.15`,
   `rootMargin: "0px 0px -10% 0px"`), unobserve after firing unless `repeat === "loop"`.
4. For `trigger="hover"` → delegate pointer events, only on `(hover: hover)`.
5. Number presets → `NumberAnimator` (see §8.5).
6. Theme presets → `ThemeController` (see §8.6).
7. If `prefers-reduced-motion: reduce` and `respectReducedMotion` → set every element straight to its
   end state (add `.pf-in`, skip keyframes), no observers.
8. Expose `window.__pf.replay(selector?)` for the editor's Replay button.
9. Idempotent: a `WeakSet` of already-initialised nodes prevents double-binding on HMR/remount.

### 8.5 Number animation

```html
<span class="pf-stat__value"
      data-pf-count="120"
      data-pf-suffix="+"
      data-pf-decimals="0"
      data-pf-separator=","
      data-pf-easing="expo-out"
      data-pf-duration="1600">120+</span>
```

- The **final formatted value is in the static markup** → SEO, no-JS and screen readers all correct.
- Animator writes intermediate values with `Intl.NumberFormat` (cached per `(locale, decimals, currency)`).
- Animation loop: `rAF` + progress → eased → format. Cancels on `visibilitychange` (hidden) and
  resumes; respects reduced motion by leaving the final value.
- `odometer` and `digit-scramble` build their DOM at init from the static text, then animate; if JS
  fails, the static text is already displayed.

### 8.6 Theme animation

**`theme-wipe`** — if `document.startViewTransition` exists, wrap the `data-theme` flip in it and add a
`::view-transition-new(root)` `clip-path: circle()` expanding from the toggle's coordinates. Fallback:
`transition: background-color .4s, color .4s` on `:root` consumers.

**`theme-scroll-morph`** — each section with `themeOverride` gets a runtime hook; on
`IntersectionObserver` entry the controller sets the override values on `documentElement` and lets the
`@property`-registered tokens transition over ~800 ms. Between sections, values interpolate back to
the document defaults. Only one section may own the palette at a time (tracked by "last intersecting
with greatest threshold").

**`theme-gradient-bg`** — pure CSS: a `background-image` with 3–4 stops and `@keyframes` on
`background-position`, `background-size: 300% 300%`. No JS; degrades to a static gradient.

---

## 9. Intro / preloader system

### 9.1 Lifecycle state machine

```
IDLE → MOUNTED → WAITING(minDuration, assets) → REVEALING → DONE
                     │                                   │
                     └──→ SKIPPED ───────────────────────┘
```

Rules:
- `MOUNTED` happens in the first inline script (before any async work) so there is **no flash** of
  the real page.
- `WAITING` = `Promise.all([minDurationPromise, assetsPromise, docFetchPromise?])` where the assets
  promise resolves on `window.load` **or** a per-asset timeout (2 s) — never blocks forever.
- `REVEALING` runs the preset's exit animation (~400–700 ms).
- `DONE` removes the overlay from the DOM and dispatches `pf:intro-done` (which the shader handoff
  in §10.7 listens for).

### 9.2 Presets

| Preset | Mechanism | Exit |
|---|---|---|
| `counter-curtain` | count 0→100 using the number animator | two panels slide apart |
| `name-mask` | `clip-path` mask reveal per line | mask slides away |
| `split-shutter` | centred divider | panels split 45° |
| `circle-wipe` | expanding circle from centre | overlay fades |
| `typewriter-decode` | `scramble` preset on the name | fade + scale |
| `minimal-fade` | solid overlay | 300 ms fade |
| `gate` | static panel + Enter button (optional audio) | button-triggered |
| `shader-reveal` | WebGL `noise-dissolve` on the overlay | dissolve |
| `particle-assemble` | canvas particles → name | particles disperse |

### 9.3 Safety net (mandatory — this is where competitors break)

1. Overlay markup is inline in `<body>` (export) or the root layout (app), not lazily mounted.
2. `<noscript><style>#pf-intro{display:none!important}</style></noscript>`.
3. Inline boot script adds `pf-js` to `<html>`; CSS hides the overlay for `html:not(.pf-js)`.
4. `setTimeout(forceHide, maxDuration + 500)` registered in the same inline script, independent of all
   other code paths.
5. Any unhandled error during intro → `window.addEventListener("error", forceHide)` **while mounted only**.
6. The real page is rendered underneath and never `display:none`d → SEO-safe, no CLS.
7. `position: fixed` overlay with `contain: strict` → no scroll or layout impact.

### 9.4 Accessibility

- Overlay: `role="presentation"` + `aria-hidden="true"`.
- `gate` preset: real `<button>`, autofocused, `aria-label`; page behind gets `aria-hidden="true"` and
  `inert` until dismissed.
- Skip: `click`, `scroll`, `Escape`, and `Enter`. Hit areas cover the whole overlay.
- Reduced motion → force `minimal-fade` (or the preset's static end state) regardless of the document.
- Never gate the site behind audio: audio is additive, the button always works without it.

### 9.5 Editor integration

Dedicated **Intro** tab (not tucked into theme settings): preset grid with live thumbnail, duration
sliders, `show` select, skippable toggle, asset-wait toggle, gate/audio config, and a Replay button.
The canvas shows a "Preview intro" affordance that only appears when the document is unchanged for
~600 ms (avoids replaying on every inspector keystroke — see §11.6).

---

## 10. Effects tier

### 10.1 Module interface

```ts
export interface EffectContext {
  el: HTMLElement;
  options: Record<string, unknown>;
  quality: "full" | "eco";
  reducedMotion: boolean;
  dpr: number;
}

export interface EffectModule {
  id: EffectId;
  needsWebGL: boolean;
  mount(ctx: EffectContext): { destroy(): void };
  fallback(ctx: EffectContext): void;   // must always produce something acceptable
}
```

`destroy()` must: cancel `rAF`, remove listeners/observers, delete GL resources, null out the canvas,
and release the shared context slot.

### 10.2 Shared infrastructure

- `webgl/context.ts` — `acquire()` / `release()` with a **single global context slot** (R10). Second
  acquirer gets a queued handoff; if none frees within 1 s, it uses its fallback.
- `ResizeObserver` per effect, debounced 100 ms, DPR clamped to `min(devicePixelRatio, 2)`.
- A single shared `rAF` ticker (`ticker.ts`) drives every canvas effect; each subscriber gets
  `(t)` and can `stop()`. Avoids N rAF loops.
- `visibilitychange` → ticker pauses; `intersection` false → subscriber pauses.
- Capability probe cached in `sessionStorage` (`pf.caps`).

### 10.3 The six effects

| Effect | Tech | Notes / params |
|---|---|---|
| `shader-gradient-mesh` | WebGL2 → WebGL1 | 3 animated noise-driven colour stops; params: speed, scale, base color, accent. Fallback: animated CSS gradient. |
| `particle-constellation` | Canvas 2D | params: density (<900device px: 40, else 90), linkDistance, speed. Also used by the `particle-assemble` intro with a `target` mask. Fallback: static dot field. |
| `noise-dissolve` | WebGL2 → WebGL1 | intro-only; patches the overlay's opacity via noise; hands off to the page shader on `pf:intro-done`. Fallback: `clip-path` iris wiping on a CSS noise texture. |
| `cursor-trail` | Canvas 2D | pointer-events: none overlay; only mounts if `matchMedia("(pointer: fine)")`; §1 px line + glow, ~14-point fade. Fallback: none (silently disabled). |
| `tilt-cards` | DOM/CSS | `perspective` + `rotateX/rotateY` from pointer position, specular gradient via `--pf-mx/--pf-my`. Parallax on inner image. Fallback: hover scale only. |
| `image-displacement` | WebGL2 | texture warp + RGB shift on hover; needs CORS-clean images (§10.6). Fallback: CSS `filter` + `transform`. |

### 10.4 Fallback chain

```
needs WebGL? → WebGL2 ✓ / WebGL1 ✓ / ✗
    → reducedMotion? → static end-state
    → quality === "eco"? → cheaper variant
    → deviceMemory < 4 || hardwareConcurrency < 4? → cheaper variant
    → effect.fallback()
```

Every effect renders *something* in every branch. `fallback()` is a required interface member, not
optional — enforced by the type system.

### 10.5 Performance rules and budgets

- Animate only `transform`, `opacity`, `filter`. No layout-triggering properties in any loop.
- Max **2 concurrent heavy (WebGL/canvas) effects** per page; the 3rd+ auto-downgrades and the editor
  shows a warning in the Effects list.
- Canvas capped at 60 fps; `eco` caps at 30 fps and halves particle counts.
- Total exported JS budget (see §13.3) forces discipline: each effect ≤ 20 KB min / ≤ 8 KB gz.
- Lighthouse target on a mid-tier phone profile: LCP ≤ 2.5 s, TBT ≤ 200 ms, CLS ≤ 0.05.

### 10.6 Image CORS proxy

WebGL cannot upload cross-origin images as textures without CORS headers.

- Editor stores the original URL.
- Renderer emits `src` = original URL, plus `data-pf-src` = the proxied URL
  (`/api/img?src=<encoded>&w=<n>`).
- Export: **must not** depend on the app's proxy (the exported file may live anywhere). Therefore at
  export time the exporter fetches each image, verifies the canvas is not tainted, and if it is,
  downgrades that effect to `fallback()` and records a warning in the export report. Optionally offers
  "inline images as data URLs" (increases file size, user opt-in).
- If the image is CORS-clean, the export uses the original URL directly.

This is the highest-risk item in the plan; budget a full day for it and test with real hosts
(GitHub raw, Unsplash, Imgur).

### 10.7 One-context rule

`shader-reveal` intro and a hero `shader-gradient-mesh` cannot both hold contexts. Sequence:

1. Intro acquires the slot.
2. `pf:intro-done` fires.
3. Intro's `destroy()` releases the slot.
4. The hero effect waits on that event, then acquires.

If the handoff fails, the hero falls back to CSS. Implemented in `webgl/context.ts` as a promise-
returning `acquire()` with a 1 s timeout.

---

## 11. Editor

### 11.1 Layout

```
┌──────────────────────────────────────────────────────────────────────┐
│ TopBar: name · saved status · device switch · Preview · Export       │
├──────────┬───────────────────────────────────────┬───────────────────┤
│ Sections │                                       │ Inspector         │
│ + Add    │            Canvas (device frame)      │ Content | Style   │
│  Hero    │                                       │ Motion | Intro    │
│  About   │                                       │                   │
│  …       │                                       │                   │
├──────────┴───────────────────────────────────────┴───────────────────┤
│ Status bar: effect budget · warnings · document size · undo/redo     │
└──────────────────────────────────────────────────────────────────────┘
```

- Canvas renders `<Document mode="preview">` inside a `DeviceFrame` with widths 390 / 834 / 1440.
- Selection: click a section to select; the inspector binds to it. Hover shows a `pf-editor-outline`.
- Interaction is handled by a transparent overlay *above* the preview so clicks select sections instead
  of triggering the portfolio's own links. In "Interact" mode the overlay is removed (for previewing
  hover effects).
- The rendered preview is the real renderer — no separate editor-side mock.

### 11.2 Store shape

```ts
interface EditorState {
  doc: PortfolioDocument;
  selectedSectionId: string | null;
  selectedSlot: string | null;
  mode: "edit" | "interact";
  device: "mobile" | "tablet" | "desktop";
  saveState: "idle" | "saving" | "saved" | "error" | "conflict";
  dirty: boolean;
  history: { past: PortfolioDocument[]; future: PortfolioDocument[] };
  lastLocalWrite: number;
  serverVersion: number;
}
```

Actions: `addSection`, `removeSection`, `moveSection`, `patchSection`, `patchMeta`, `patchTheme`,
`addMotion`, `removeMotion`, `patchMotion`, `patchIntro`, `patchEffects`, `applyTemplate`, `undo`,
`redo`, `replaceDocument`.

### 11.3 Undo/redo

- Hand-rolled snapshot history, **structured-clone** of `doc`, capped at 50 entries.
- Coalescing: consecutive edits to the same `(sectionId, field)` within 600 ms collapse into one
  history entry (so typing a headline is one undo, not 40).
- `undo`/`redo` also restore selection for orientation.
- Keyboard: `Ctrl/Cmd+Z`, `Ctrl/Cmd+Shift+Z`, `Ctrl/Cmd+Y`.

### 11.4 Autosave and concurrency

- Debounce 1200 ms after last change; immediate flush on blur/route change/`beforeunload`.
- Write path: client Supabase `update` with `.eq("version", serverVersion)` (optimistic concurrency).
  If 0 rows → `saveState: "conflict"` → modal: "Reload server version" / "Keep mine (overwrite)".
- `localStorage` mirror per portfolio on every keystroke (crash safety), cleared after a successful
  save. On load, if the mirror is newer than the server row, offer restore.
- `visibilitychange` → flush.

### 11.5 Inspector tabs

**Content** — controlled inputs bound to the selected section's `content`; add/remove/reorder list
items; URL validation inline; character counters on SEO fields.

**Style** — theme picker (palette presets + individual swatches), font selects (curated), radius and
spacing sliders, layout picker (thumbnails), per-section `themeOverride` toggle.

**Motion** — list of motion refs on the section. Add → slot select → preset grid (filtered by
`appliesTo`) → params. Row controls: reorder, delay/duration/easing, trigger, delete. Inline "Replay"
per row. A badge shows "works without JS" when `requiresJS === false`.

**Intro** — as §9.5.

### 11.6 Replay semantics

`window.__pf.replay()` re-runs the runtime on all `[data-pf-motion]` nodes:
1. Remove `.pf-in` from all targets (and reset number text to the final value).
2. Force a reflow.
3. Re-observe / re-trigger.

Debounced into a queue (150 ms) so dragging a duration slider doesn't thrash. An "auto-replay on
change" toggle (default on for the Motion tab only) makes tuning feel live.

### 11.7 Keyboard shortcuts

| Key | Action |
|---|---|
| `Cmd/Ctrl+Z` / `Shift+Z` | undo / redo |
| `Cmd/Ctrl+S` | force save |
| `Cmd/Ctrl+E` | open export |
| `Cmd/Ctrl+P` | toggle preview (chrome hidden) |
| `Delete` | delete selected section (with confirm) |
| `↑` / `↓` with section focused | select prev/next |
| `Esc` | deselect / close modal |

### 11.8 Preview modes

- **Edit** — overlay captures clicks; motion still plays.
- **Interact** — overlay off; links and hover effects live; a floating "back to editing" chip.
- **Fullscreen preview** — route `/editor/[id]/preview` rendering `<Document mode="export">` so what
  you see is byte-identical to the export.

---

## 12. Backend

### 12.1 Schema (migration `0001_init.sql`)

```sql
create type portfolio_visibility as enum ('private','public');

create table public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  username     text unique check (username ~ '^[a-z0-9-]{3,30}$'),
  display_name text,
  avatar_url   text,
  created_at   timestamptz not null default now()
);

create table public.portfolios (
  id           uuid primary key default gen_random_uuid(),
  owner_id     uuid not null references auth.users(id) on delete cascade,
  slug         text unique check (slug ~ '^[a-z0-9-]{3,60}$'),
  title        text not null default 'Untitled portfolio',
  document     jsonb not null,
  visibility   portfolio_visibility not null default 'private',
  version      integer not null default 1,
  published_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index portfolios_owner_idx on public.portfolios(owner_id);

create table public.portfolio_versions (
  id           uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.portfolios(id) on delete cascade,
  document     jsonb not null,
  label        text,
  created_at   timestamptz not null default now()
);
create index portfolio_versions_pid_idx on public.portfolio_versions(portfolio_id, created_at desc);

create or replace function public.set_updated_at() returns trigger
language plpgsql as $$
begin new.updated_at = now(); new.version = old.version + 1; return new; end $$;

create trigger portfolios_updated_at before update on public.portfolios
for each row execute function public.set_updated_at();

-- auto-create profile on signup
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();
```

### 12.2 Policies (migration `0002_policies.sql`)

```sql
alter table public.profiles          enable row level security;
alter table public.portfolios        enable row level security;
alter table public.portfolio_versions enable row level security;

create policy "own profile"        on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "own portfolios"     on public.portfolios
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create policy "public portfolios"  on public.portfolios
  for select using (visibility = 'public');

create policy "own versions rw"    on public.portfolio_versions
  for all using (exists (select 1 from public.portfolios p
                         where p.id = portfolio_id and p.owner_id = auth.uid()))
  with check (exists (select 1 from public.portfolios p
                      where p.id = portfolio_id and p.owner_id = auth.uid()));

create policy "public versions read" on public.portfolio_versions
  for select using (exists (select 1 from public.portfolios p
                            where p.id = portfolio_id and p.visibility = 'public'));
```

Note: the `set_updated_at` trigger bumps `version` on every update, which the optimistic-concurrency
check in §11.4 uses. The client sends `version` explicitly in the `update` payload? **No** — the
trigger owns it. The client sends `.eq("version", knownVersion)` only as a WHERE guard.

### 12.3 Auth flows

- Email magic link (`signInWithOtp`, `redirectTo = /auth/callback?next=/dashboard`).
- OAuth: GitHub, Google.
- `@supabase/ssr` with cookie-based sessions; Next 16 renames middleware to **`proxy.ts`** (exported
  function `proxy`), which refreshes the token on every request and redirects unauthenticated
  `/editor/*` and `/dashboard` to `/login`. Identity checks use `auth.getClaims()` (verified), never
  `auth.getSession()`.
- `/auth/callback` exchanges the code, then upserts the profile row if missing (belt-and-braces
  alongside the trigger).

### 12.4 API surface

| Method | Route | Purpose | Auth |
|---|---|---|---|
| — | Supabase client (RLS) | CRUD portfolios, autosave | session |
| `POST` | `/api/portfolios/[id]/publish` | snapshot → `portfolio_versions`, set `visibility`, ensure slug | owner |
| `GET` | `/api/img` | CORS image proxy (also used for textures) | none |
| `POST` | `/api/export/html` | build single-file HTML | owner (body = doc) |
| `POST` | `/api/export/react` | build zip | owner (body = doc) |

Export routes validate the body with `PortfolioDocument.parse()` before rendering — rendering
unvalidated JSON is how you get a 500 in front of a user.

### 12.5 Publishing and versions

- Publishing writes a `portfolio_versions` row (label = ISO timestamp), sets `visibility='public'`,
  `published_at=now()`.
- The editor also writes a version snapshot every 50 saves (rolling), so "restore" exists without a
  UI for named versions yet.
- `/p/[slug]` renders the **published** document (from the latest version row, falling back to
  `document`), `revalidate = 60`, `generateMetadata` from `meta.seo`, and the same `<Document>` in
  export mode. This is your best export test: if `/p/[slug]` looks right, the HTML export is right.

### 12.6 Image proxy

`GET /api/img?src=<url>&w=<px>`:
- Allow-list protocol (`https:` only), reject private IP literals and `localhost`.
- 10 s timeout, 8 MB cap, content-type must be `image/*`.
- `fetch` → stream back with `Cache-Control: public, max-age=86400, s-maxage=604800` and
  `Access-Control-Allow-Origin: *`.
- Re-encoding (sharp) is post-MVP; v1 passes bytes through after validation.

---

## 13. Export pipeline

### 13.1 HTML export algorithm (`packages/export/src/html.ts`)

```
1. PortfolioDocument.parse(input)
2. tokensCss  = generateTokens(doc.theme)
3. markup     = renderToStaticMarkup(<Document doc={doc} mode="export" />)
4. runtimeJs  = prebuilt motion runtime (already bundled at build time, not at request time)
5. effectsJs  = prebuilt effects bundle, tree-shaken to only the effects used
6. shaders    = only the GLSL strings for used effects (inlined as JS template literals)
7. html = template({ markup, tokensCss, css: BASE+LAYOUT+COMPONENTS+MOTION+EFFECTS,
                     runtimeJs, effectsJs, meta, introConfig })
8. size = gzip(html).length → attach report
```

Details:

- The CSS and runtime bundles are **built once** at app build time (`packages/export/dist`) and imported
  as strings. The route does zero bundling per request — otherwise the first export takes 5 s.
- Intro config is serialised into a `data-pf-intro='{...}'` attribute + a tiny inline boot script.
- Everything inline: no external CSS, no external JS, no external fonts *except* the Google Fonts
  `<link>` (documented in the README; a "no external requests" toggle is post-MVP).
- Output is `<!doctype html>` + `<html data-theme="dark" class="pf-js">` + `<head>` + `<body>`.
- Deterministic: no timestamps in the HTML body (only in an HTML comment if the user opts in).

### 13.2 React export (`packages/export/src/react.ts`)

Zip contents:

```
portfolio/
├── package.json                 # react, react-dom, vite, @vitejs/plugin-react
├── vite.config.ts
├── tsconfig.json
├── index.html
├── README.md                    # dev/build/deploy instructions
├── portfolio.json               # the document
└── src/
    ├── main.tsx
    ├── App.tsx                  # <Document doc={doc} mode="export" />
    ├── renderer/                # verbatim copy of @pf/renderer/src
    │   ├── Document.tsx … sections/ … intro/ … effects/
    │   └── styles/*.css
    ├── motion/runtime.ts
    └── schema/                  # zod schemas, so the user can validate edits
```

- The package.json is generated with pinned versions actually used by this build.
- `README.md` includes: `npm i`, `npm run dev`, `npm run build`, how to deploy `dist/` to Netlify /
  Vercel / GitHub Pages, and how to edit `portfolio.json`.
- Workspace imports (`@pf/renderer`) are rewritten to relative paths during zipping — this is why the
  renderer must not import workspace-only helpers (R1 enforcement via an ESLint rule).

### 13.3 Size budget and report

| Scenario | Budget (gzipped) |
|---|---|
| No effects, no intro | ≤ 60 KB |
| Intro + 2 effects | ≤ 250 KB |
| Hard warning threshold | 400 KB |

The export dialog shows: HTML size, JS size, CSS size, number of effects, and a warnings list
(e.g. "Effect `image-displacement` disabled: image lacks CORS headers", "3 heavy effects on one
page; 1 downgraded"). Warnings must be actionable, not decorative.

### 13.4 Export self-test

Before returning the file, the route performs a cheap sanity pass:
- `markup` contains every section's heading text.
- No `undefined`/`NaN`/`[object Object]` tokens in the output (regex guard).
- `data-pf-motion` values all exist in the registry.
- Optional (env-gated) Playwright smoke run on the generated HTML in CI — not in the request path.

### 13.5 Hosted `/p/[slug]`

Uses `renderToStaticMarkup` server-side for the initial paint? No — it renders `<Document mode="export">`
as a normal React server component, which is already SSR. The intro overlay is present in the SSR
output, so there is no flash. This route is the cheapest way to validate every theme/motion change.

---

## 14. Templates

Three hand-authored `PortfolioDocument` JSONs, each exercising a different subset:

| Template | Theme | Layout mix | Shows off |
|---|---|---|---|
| `minimal` | light, mono accent, airy | hero `split-left`, projects `grid-2`, experience `compact` | restraint; no intro; `stats-stagger` |
| `editorial` | dark, serif display, bold | hero `full-bleed`, projects `bento`, about `two-col` | `name-mask` intro, `theme-scroll-morph`, tilt cards |
| `playful` | light, saturated accents | hero `centered`, projects `masonry`, skills `chips` | `particle-assemble` intro, cursor trail, shader gradient |

Templates are validated by the same schema in a unit test, and each one has a Playwright render test
(snapshot at 1440 px) so a renderer change that breaks a template is caught.

---

## 15. Milestones

Estimates assume one developer working part-time (evenings), non-including design polish.

### Phase 0 — Foundation (S, ~2 evenings)

- [ ] pnpm + Turborepo workspace, 4 packages, shared tsconfig/eslint
- [ ] `@pf/schema` with the full document schema + `createEmptyDocument()` + `migrate()`
- [ ] Supabase project, migrations 0001/0002, generated types
- [ ] Next app shell, Tailwind 4, auth (magic link + GitHub), `proxy.ts`
- [ ] `/dashboard` listing an empty state

**Done when:** log in with GitHub, land on `/dashboard`, see your profile row in Supabase.
**Risk:** auth cookie handling with Next 16 — verify the `@supabase/ssr` proxy pattern early.

### Phase 1 — Renderer + tokens + first template (M, ~4 evenings)

- [ ] `styles/tokens.css` generator + `@property` registrations + base/layout/components CSS
- [ ] Hero + About + Projects sections, theme-driven, responsive
- [ ] Markdown-lite parser (unit tested)
- [ ] `templates/minimal` JSON
- [ ] Route `/p/[slug]` rendering a hardcoded doc (no DB yet)

**Done when:** `/p/demo` renders the minimal template, responsive at 390/834/1440, and swapping the
theme object in the JSON changes every colour with no component edits.

### Phase 2 — Editor shell (L, ~7 evenings)

- [ ] zustand store + actions + history
- [ ] EditorShell layout, SectionList with dnd-kit, Canvas + DeviceFrame, click-to-select overlay
- [ ] Inspector Content + Style tabs for all 6 section types
- [ ] Add/remove/duplicate/reorder sections
- [ ] Autosave with version guard + localStorage mirror + conflict modal
- [ ] Keyboard shortcuts

**Done when:** create from template, edit every text field, reorder, reload the page — all changes
persist, undo/redo is correct across 20 mixed operations, and two tabs produce the conflict modal.

### Phase 3 — Motion registry (M, ~5 evenings)

- [ ] All ~30 presets (CSS) + registry + typed IDs
- [ ] `split.ts` build-time splitting with `aria-label`
- [ ] `runtime.ts`: IO, load, hover, reduced motion, `__pf.replay`
- [ ] Number animator + formatters + odometer + scramble
- [ ] Theme controller: wipe, scroll morph, gradient bg
- [ ] Motion tab + picker + per-row replay

**Done when:** every preset is selectable, plays on the canvas, and Replay re-runs it without a page
reload; reduced-motion mode shows end states; split text is copy-pasteable as one string.

### Phase 4 — Intro system (M, ~4 evenings)

- [ ] 7 CSS presets + `gate`
- [ ] Lifecycle state machine + safety net (§9.3) + force-hide timeout
- [ ] Intro tab + replay + thumbnail previews
- [ ] `noscript` + `html:not(.pf-js)` behaviour verified

**Done when:** a deliberately thrown error inside the intro still reveals the page within
`maxDuration + 500ms`; with JS disabled the overlay is invisible; Escape skips.

### Phase 5 — Effects tier (L, ~9 evenings)

Build order is fixed by dependencies (§10.3 order).

- [ ] `webgl/context.ts` single-slot acquire/release + shared ticker + caps probe
- [ ] `shader-gradient-mesh` (+ CSS fallback)
- [ ] `particle-constellation` (+ static fallback)
- [ ] `noise-dissolve` intro preset + `pf:intro-done` handoff
- [ ] `cursor-trail` (pointer:fine only)
- [ ] `tilt-cards`
- [ ] `image-displacement` + `/api/img` proxy + export CORS downgrade
- [ ] Effects tab + quality toggle + concurrency warning + budget display

**Done when:** all six mount, destroy cleanly (no context leaks across 20 intro replays), fall back
correctly with WebGL disabled (`chrome --disable-webgl`), and mobile throttling shows no dropped
frames below 30 fps in `eco` mode.

### Phase 6 — Export (M, ~5 evenings)

- [ ] Prebuilt export bundles at build time
- [ ] `html.ts` + template + inlined runtime/effects/shaders
- [ ] `react.ts` + zip + path rewriting + README generation
- [ ] Export dialog: tabs, copy, download, size report, warnings
- [ ] Playwright round-trip: export → save → load → assert text visible + no console errors
- [ ] Playwright no-JS test: export with `javaScriptEnabled: false` → all content visible, intro hidden

**Done when:** both downloads work from a cold browser profile; the HTML opens from `file://`; the
React zip runs `npm i && npm run dev` with zero errors.

### Phase 7 — Polish and launch (M, ~5 evenings)

- [ ] Templates 2 and 3, template picker on `/dashboard`
- [ ] SEO metadata, favicon generation, OG image (static, post-MVP note)
- [ ] Accessibility pass: axe on editor + `/p/[slug]` + exported HTML, zero criticals
- [ ] Empty states, loaders, error boundaries, 404
- [ ] Rate limiting on export routes (per user per minute)
- [ ] Deploy (Vercel + Supabase), custom env, backup of migrations
- [ ] README + 3-minute demo GIF

**Done when:** a new user can sign up, pick a template, edit, publish, and export in under five
minutes with no console errors.

**Total: ~41 evening sessions (~6–7 weeks part-time).** Phases 0–4 (~22 sessions) produce a
launchable product; Phase 5 is the riskiest and can ship behind `effects.quality = "off"` as default
until it's proven.

---

## 16. Testing strategy

| Layer | Tool | What |
|---|---|---|
| Schema | vitest | round-trip parse, defaults applied, migrations from v0 shapes, invalid docs rejected |
| Markdown-lite | vitest | bold/italic/link/list/paragraph, XSS-ish input stays inert |
| Motion | vitest | registry invariants: unique IDs, every preset's `cssClass` exists in `motion.css`, every `appliesTo` slot is valid for its section |
| Export | vitest | HTML contains each section heading; size under budget; no `undefined`/`NaN` |
| Renderer | Playwright | snapshot at 3 widths per template |
| E2E | Playwright | signup → template → edit → autosave → reload → export → re-open |
| Export no-JS | Playwright | full content visible, intro not blocking |
| A11y | axe-core | editor, `/p/[slug]`, exported HTML — fail on `critical` |
| Perf | Playwright + CDP | LCP/TBT/CLS on the exported file, mid-tier CPU throttle |

CI gate: unit + schema + export tests on every push; E2E on PRs touching `renderer/` or `export/`.

---

## 17. Performance budgets

| Metric | Target |
|---|---|
| Editor TTI (dev build) | ≤ 4 s |
| Autosave round trip | ≤ 400 ms p95 |
| Canvas effects | 60 fps desktop / 30 fps `eco` |
| Exported HTML (no effects) | ≤ 60 KB gz |
| Exported HTML (intro + 2 effects) | ≤ 250 KB gz |
| `/p/[slug]` LCP (mobile, 4G throttle) | ≤ 2.5 s |
| Intro blocking time | ≤ `maxDuration` (3 s hard cap) |

Guardrails in code: a `budget.ts` shared by the export report and CI so the numbers in the docs and the
numbers in the build cannot drift.

---

## 18. Accessibility checklist

- [ ] Every interactive element is a real `<button>`/`<a>`; no `div` click handlers.
- [ ] Focus visible everywhere (`:focus-visible` outline token).
- [ ] Editor: full keyboard operation for add/remove/reorder (dnd-kit keyboard sensor).
- [ ] Split text exposes the full string via `aria-label`; fragments `aria-hidden`.
- [ ] Animated numbers expose the final value in markup.
- [ ] `prefers-reduced-motion` disables keyframes, intro, canvas animation, tilt and trails.
- [ ] Intro overlay: `role="presentation"`, `aria-hidden`, `inert` on page content when gated.
- [ ] Colour contrast ≥ 4.5:1 for body text in all shipped palettes (palette validation unit test).
- [ ] Inspector inputs all have labels; errors use `aria-describedby` + `role="alert"`.
- [ ] Export includes `lang="en"`, skip link, and semantic landmarks.

---

## 19. Risks and mitigations

| # | Risk | Impact | Mitigation |
|---|---|---|---|
| 1 | Image displacement blocked by CORS on real hosts | High | Proxy + export-time taint detection + automatic fallback + explicit export warning. Test early in Phase 5. |
| 2 | Two WebGL contexts (intro + hero) on mobile | High | Single-slot context manager + `pf:intro-done` handoff + CSS fallback. |
| 3 | Renderer drifts from export (two visual truths) | High | R1/R2/R9 enforced by ESLint boundaries; `/p/[slug]` uses the export renderer; snapshot tests. |
| 4 | Generated CSS gets unmaintainable as themes multiply | Medium | Curated token enums only; no free-text colours/fonts; single tokens generator. |
| 5 | Intro traps users on JS error | Critical to UX | §9.3 safety net + a mandatory E2E test that throws inside the intro. |
| 6 | Canvas effects tank mobile battery | Medium | 2-effect cap, `eco` mode, `deviceMemory` probe, visibility pausing. |
| 7 | Export size creep | Medium | Budget module + CI assertion + tree-shaken effects bundle. |
| 8 | Autosave clobbering across tabs | Medium | Optimistic concurrency on `version` + conflict modal + localStorage mirror. |
| 9 | Markdown-lite becomes a security hole | Low | No HTML passthrough, URL scheme allow-list (`https`, `mailto`), unit tests. |
| 10 | Next 16 / Supabase SSR cookie API drift | Medium | Phase 0 spike, follow official `@supabase/ssr` proxy example, pin versions. **Resolved in Phase 0:** Next 16 renames middleware → `proxy.ts`; TypeScript pinned to 5.9.3 because the TS 7 native port is outside `typescript-eslint`'s supported range (<6.1). |
| 11 | Tailwind 4 leaks into renderer | Medium | Separate CSS build for renderer; ESLint `no-restricted-imports`; visual regression catches it. |
| 12 | Scope: 30 presets + 9 intros + 6 effects + dual export | High | Feature flag `effects.quality`; ship Phases 0–4 first. |

---

## 20. Open decisions

| # | Question | Default if no answer |
|---|---|---|
| D1 | React export: Vite (decided) or also Next.js variant? | Vite only in v1. |
| D2 | Generation: wizard only, or AI in v1? | Wizard only; AI hook as `generateDocument(text): PortfolioDocument` later. |
| D3 | Image uploads in v1? | No — URL + proxy. Supabase Storage post-MVP. |
| D4 | Free-text custom fonts? | No — curated list only. |
| D5 | "No external requests" export toggle (inline fonts)? | Post-MVP. |
| D6 | Custom domains for `/p/[slug]`? | Post-MVP. |

---

## 21. Definition of done (MVP)

1. A new user can sign up with GitHub, create a portfolio from a template, and see it rendered.
2. All 6 section types are editable; content, theme, layout and motion changes are reflected live.
3. At least 25 of the ~30 motion presets ship and are selectable, with Replay working.
4. The intro runs by default (≤2 s, skippable), and every safety-net test passes.
5. Four of six effects are available and fall back cleanly on unsupported hardware; the rest are
   implemented and flagged if incomplete.
6. Autosave survives a reload, a crash, and a two-tab conflict.
7. Publishing produces a working `/p/[slug]` that matches the export.
8. Both exports download, open, and run with zero console errors, including with JS disabled.
9. axe reports zero critical issues on the editor, `/p/[slug]` and the exported file.
10. Exported HTML is under 250 KB gzipped with the intro and two effects enabled.

---

## 22. Suggested first session

1. `pnpm init` workspace, 4 packages, shared tsconfig, ESLint boundary rules for R1/R2.
2. Write `@pf/schema/src/document.ts` + `defaults.ts` + a `minimal` template.
3. Scaffold `@pf/renderer` with `tokens.css` generation and the **Hero** section only.
4. Build a throwaway `/p/demo` route that renders the template via `renderToStaticMarkup` and prints
   the HTML string on screen.

That last step is deliberately ugly but proves the entire thesis — document → renderer → static HTML
— on day one, before any editor, database or animation exists.
