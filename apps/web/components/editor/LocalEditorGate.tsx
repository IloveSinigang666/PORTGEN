"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { PortfolioDocument } from "@pf/schema";
import { loadLocalPortfolio } from "@/lib/local-portfolios";
import { EditorShell } from "./EditorShell";

/**
 * Reads the portfolio from this device's storage and boots the editor.
 * Deliberately client-only: guest mode has no account to authorize against,
 * so the editor works signed-out and offline. Storage is unavailable during
 * SSR, hence the load-after-mount flow.
 */
export function LocalEditorGate({ id }: { id: string }) {
  const [loaded, setLoaded] = useState<{ title: string; doc: PortfolioDocument } | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    const found = loadLocalPortfolio(id);
    if (found) setLoaded({ title: found.meta.title, doc: found.doc });
    else setMissing(true);
  }, [id]);

  if (!loaded && !missing) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-surface" role="status">
        <div className="h-2 w-40 animate-pulse rounded-full bg-white/10" />
      </div>
    );
  }

  if (missing || !loaded) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6">
        <div className="rounded-2xl border border-line bg-panel p-8 text-center">
          <h1 className="text-lg font-semibold text-fg">Not on this device</h1>
          <p className="mt-2 text-sm text-fg-muted">
            Portfolios are saved in this browser, so a link from another device
            or browser cannot open this one.
          </p>
          <Link
            href="/dashboard"
            className="mt-6 inline-block rounded-xl border border-line px-4 py-2 text-sm text-fg transition hover:border-line-strong"
          >
            Back to your portfolios
          </Link>
        </div>
      </main>
    );
  }

  return (
    <EditorShell
      portfolioId={id}
      title={loaded.title}
      serverVersion={0}
      initialDoc={loaded.doc}
    />
  );
}
