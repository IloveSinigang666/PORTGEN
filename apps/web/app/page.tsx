import Link from "next/link";

const FEATURES = [
  {
    title: "Edit, don't code",
    body: "Typed sections — hero, about, projects, skills, experience, contact — with layout presets you can reorder.",
  },
  {
    title: "Motion built in",
    body: "Around 30 presets: typewriter, split-letter, count-up, odometer, scroll-driven theme morphs and more.",
  },
  {
    title: "Cinematic intro",
    body: "A skippable preloader sequence under two seconds, with a safety net so no visitor ever gets trapped.",
  },
  {
    title: "Take the code with you",
    body: "Export one self-contained HTML file, or a full Vite + React project. The preview is exactly what you export.",
  },
];

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl flex-col justify-center px-6 py-24">
      <p className="text-sm font-medium tracking-wide text-brand-400 uppercase">
        Phase 0 · scaffold
      </p>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
        Build a portfolio that moves.
      </h1>
      <p className="mt-6 max-w-2xl text-lg text-neutral-400">
        An editor for your own portfolio — content, themes, layout, text and number
        animations, a loading sequence — that hands you the finished code when you are
        done.
      </p>

      <div className="mt-10 flex flex-wrap gap-4">
        <Link
          href="/dashboard"
          className="rounded-lg bg-brand-500 px-5 py-3 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          Open dashboard
        </Link>
        <Link
          href="/login"
          className="rounded-lg border border-ink-700 px-5 py-3 text-sm font-medium text-neutral-200 transition hover:border-neutral-500"
        >
          Sign in
        </Link>
      </div>

      <dl className="mt-20 grid gap-6 sm:grid-cols-2">
        {FEATURES.map((feature) => (
          <div key={feature.title} className="rounded-xl border border-ink-700 bg-ink-900 p-6">
            <dt className="font-medium text-neutral-100">{feature.title}</dt>
            <dd className="mt-2 text-sm leading-relaxed text-neutral-400">{feature.body}</dd>
          </div>
        ))}
      </dl>
    </main>
  );
}
