import Link from "next/link";
import { HeroDemo } from "@/components/landing/hero-demo";

const FEATURES = [
  {
    title: "Edit, don't code",
    body: "Typed sections for hero, about, projects, skills, experience and contact, with layout presets you can reorder by dragging.",
  },
  {
    title: "Motion built in",
    body: "32 presets: typewriter, split letters, wave, count-up, odometer, scroll-driven theme morphs. Each one previews itself on hover.",
  },
  {
    title: "Cinematic intro",
    body: "Nine preloader sequences: shader dissolves, particle assemblies and curtain wipes. Always skippable, never trapping a visitor.",
  },
  {
    title: "Take the code with you",
    body: "Export one self-contained HTML file or a full Vite + React project. The preview is exactly what you export, byte for byte.",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-dvh">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <span className="flex items-center gap-2 text-sm font-medium text-fg">
          <svg width="20" height="20" viewBox="0 0 32 32" aria-hidden="true">
            <path
              d="M6 24 L16 8 L26 24"
              stroke="currentColor"
              strokeWidth="2.6"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="16" cy="24" r="2" fill="currentColor" />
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
          <h1 className="text-4xl font-medium tracking-tight text-balance text-fg sm:text-5xl">
            Build a portfolio that moves.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-fg-muted">
            An editor for your own portfolio: edit the content, themes, layout,
            text and number animations and the loading sequence, and it hands
            you the finished code when you are done.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/dashboard"
              className="rounded-xl bg-fg px-5 py-3 text-sm font-medium text-surface transition hover:opacity-85"
            >
              Start building
            </Link>
            <Link
              href="/p/demo"
              className="rounded-xl border border-line px-5 py-3 text-sm text-fg transition hover:border-line-strong hover:bg-card-hover"
            >
              See a live demo →
            </Link>
          </div>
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
              <dt className="font-medium text-fg">{feature.title}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-fg-muted">
                {feature.body}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-12 rounded-2xl border border-line bg-panel p-8 text-center">
          <h2 className="text-xl font-medium text-fg">Ready in an afternoon.</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-fg-muted">
            Pick a template, make it yours, export the code. No build config, no
            framework lock-in. The output is plain HTML or a Vite + React
            project you own.
          </p>
          <Link
            href="/dashboard"
            className="mt-6 inline-block rounded-xl bg-fg px-6 py-3 text-sm font-medium text-surface transition hover:opacity-85"
          >
            Open the editor
          </Link>
        </div>
      </section>

      <footer className="border-t border-line py-8 text-center text-xs text-fg-faint">
        Portfolio Generator. Edit, animate, export.
      </footer>
    </main>
  );
}
