"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { PortfolioDocument } from "@pf/schema";
import { Document } from "@pf/renderer";
import { loadLocalPortfolio } from "@/lib/local-portfolios";
import { MotionRuntime } from "./motion-runtime";

/**
 * Full-page preview of a portfolio stored on this device (Phase 8,
 * guest-first). Mounts after load because localStorage is unavailable
 * during SSR.
 */
export function LocalPreviewGate({ id }: { id: string }) {
  const [doc, setDoc] = useState<PortfolioDocument | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    const found = loadLocalPortfolio(id);
    if (found) setDoc(found.doc);
    else setMissing(true);
  }, [id]);

  if (!doc && !missing) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-surface" role="status">
        <div className="h-2 w-40 animate-pulse rounded-full bg-white/10" />
      </div>
    );
  }

  if (missing || !doc) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6">
        <div className="rounded-2xl border border-line bg-panel p-8 text-center">
          <h1 className="text-lg font-semibold text-fg">Not on this device</h1>
          <p className="mt-2 text-sm text-fg-muted">
            Portfolios are saved in this browser.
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
    <main className="min-h-dvh">
      <Document doc={doc} mode="export" />
      <MotionRuntime doc={doc} />
    </main>
  );
}
