import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 text-center">
      <p className="font-mono text-sm text-brand-400">404</p>
      <h1 className="mt-2 text-2xl font-semibold">Not here</h1>
      <p className="mt-2 text-sm text-neutral-400">
        This portfolio doesn&apos;t exist, is private, or the link is wrong.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-lg border border-ink-700 px-4 py-2.5 text-sm text-neutral-200 transition hover:border-neutral-500"
      >
        Back home
      </Link>
    </main>
  );
}
