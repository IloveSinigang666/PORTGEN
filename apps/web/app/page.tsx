import Link from "next/link";
import type { ReactElement } from "react";
import { HeroDemo } from "@/components/landing/hero-demo";

const FEATURES = [
  {
    title: "Edit, don't code",
    body: "Typed sections — hero, about, projects, skills, experience, contact — with layout presets you can reorder by dragging.",
    icon: (
      <path d="M4 6h16M4 12h10M4 18h13" strokeLinecap="round" strokeLinejoin="round" />
    ),
  },
  {
    title: "Motion built in",
    body: "32 presets: typewriter, split letters, wave, count-up, odometer, scroll-driven theme morphs — each one previews itself on hover.",
    icon: (
      <path d="M13 2 4.5 13.5H11L9.5 22 19 10h-6.5L13 2Z" strokeLinecap="round" strokeLinejoin="round" />
    ),
  },
  {
    title: "Cinematic intro",
    body: "Nine preloader sequences — shader dissolves, particle assemblies, curtain wipes — always skippable, never trapping a visitor.",
    icon: (
      <path d="M3 4h18v16H3V4Zm7 5.5 5 2.5-5 2.5v-5Z" strokeLinecap="round" strokeLinejoin="round" />
    ),
  },
  {
    title: "Take the code with you",
    body: "Export one self-contained HTML file or a full Vite + React project. The preview is exactly what you export — byte for byte.",
    icon: (
      <path d="M12 3v12m0 0 4-4m-4 4-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" strokeLinecap="round" strokeLinejoin="round" />
    ),
  },
];

const STATS = [
  { value: "32", label: "motion presets" },
  { value: "9", label: "intro sequences" },
  { value: "6", label: "heavy effects" },
  { value: "2", label: "export targets" },
];

function FeatureIcon({ children }: { children: ReactElement }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-brand-500"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        {children}
      </svg>
    </span>
  );
}

export default function HomePage() {
  return (
    <main className="min-h-dvh">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <span className="flex items-center gap-2 text-sm font-semibold text-fg">
          <svg width="20" height="20" viewBox="0 0 32 32" aria-hidden="true">
            <rect width="32" height="32" rx="7" fill="#0b0b0f" />
            <path d="M8 22 L16 9 L24 22" stroke="#7c5cff" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="16" cy="22" r="2.2" fill="#22d3ee" />
          </svg>
          Portfolio Generator
        </span>
        <nav className="flex items-center gap-3 text-sm">
          <Link
            href="/p/demo"
            className="rounded-lg px-3 py-2 text-fg-muted transition hover:text-fg"
          >
            Live demo
          </Link>
          <Link
            href="/login"
            className="rounded-lg border border-line px-3.5 py-2 text-fg transition hover:border-line-strong hover:bg-card-hover"
          >
            Sign in
          </Link>
        </nav>
      </header>

      {/* ---- hero ---- */}
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-6 pt-10 pb-16 lg:grid-cols-[2fr_3fr]">
        <div>
          <p className="text-sm font-medium tracking-wide text-brand-500 uppercase">
            Your work, animated
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-balance text-fg sm:text-5xl xl:text-6xl">
            Build a portfolio that moves.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-fg-muted">
            An editor for your own portfolio — content, themes, layout, text and
            number animations, a loading sequence — that hands you the finished
            code when you are done.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/dashboard"
              className="rounded-xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-600"
            >
              Start building
            </Link>
            <Link
              href="/p/demo"
              className="rounded-xl border border-line px-5 py-3 text-sm font-medium text-fg transition hover:border-line-strong hover:bg-card-hover"
            >
              See a live demo →
            </Link>
          </div>
          <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <dt className="sr-only">{stat.label}</dt>
                <dd className="text-2xl font-bold text-fg">{stat.value}</dd>
                <dd className="text-xs text-fg-faint">{stat.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <HeroDemo />
      </section>

      {/* ---- features ---- */}
      <section className="mx-auto max-w-7xl px-6 pb-24">
        <dl className="grid gap-4 sm:grid-cols-2">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-line bg-panel p-6 transition hover:border-line-strong"
            >
              <div className="flex items-center gap-3">
                <FeatureIcon>{feature.icon}</FeatureIcon>
                <dt className="font-semibold text-fg">{feature.title}</dt>
              </div>
              <dd className="mt-3 text-sm leading-relaxed text-fg-muted">{feature.body}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-12 rounded-2xl border border-line bg-panel p-8 text-center">
          <h2 className="text-2xl font-semibold text-balance text-fg">
            Ready in an afternoon.
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-fg-muted">
            Pick a template, make it yours, export the code. No build config, no
            framework lock-in — the output is plain HTML or a Vite + React
            project you own.
          </p>
          <Link
            href="/dashboard"
            className="mt-6 inline-block rounded-xl bg-brand-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-600"
          >
            Open the editor
          </Link>
        </div>
      </section>

      <footer className="border-t border-line py-8 text-center text-xs text-fg-faint">
        Portfolio Generator — edit, animate, export.
      </footer>
    </main>
  );
}
