"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { NewPortfolioButton } from "@/components/dashboard/new-portfolio-button";
import {
  deleteLocalPortfolio,
  listLocalPortfolios,
  type LocalPortfolioMeta,
} from "@/lib/local-portfolios";

function formatDate(value: number): string {
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/**
 * Guest-first dashboard: the list comes from this browser's storage, so the
 * page works signed-out and needs no Supabase configuration. The local list
 * is read after mount (localStorage is unavailable during SSR).
 */
export default function DashboardPage() {
  const [portfolios, setPortfolios] = useState<LocalPortfolioMeta[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setPortfolios(listLocalPortfolios());
    setReady(true);
  }, []);

  function remove(id: string): void {
    if (!window.confirm("Delete this portfolio from this browser? This cannot be undone.")) {
      return;
    }
    deleteLocalPortfolio(id);
    setPortfolios((current) => current.filter((portfolio) => portfolio.id !== id));
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Your portfolios</h1>
          <p className="mt-1 text-sm text-fg-muted">
            Saved in this browser — no account needed.
          </p>
        </div>
        <NewPortfolioButton />
      </header>

      {ready && portfolios.length === 0 ? (
        <div className="mt-12">
          <div className="rounded-2xl border border-dashed border-line bg-panel/60 p-12 text-center">
            <span
              aria-hidden="true"
              className="mx-auto mb-4 block h-14 w-14 rounded-2xl bg-accent-soft"
            />
            <p className="text-lg font-medium text-fg">No portfolios yet</p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-fg-muted">
              Create your first one from a starter template, then edit sections, theme and
              animation, and export a finished site.
            </p>
          </div>
        </div>
      ) : null}

      {portfolios.length > 0 ? (
        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
          {portfolios.map((portfolio) => (
            <li
              key={portfolio.id}
              className="relative rounded-xl border border-line bg-panel transition hover:-translate-y-0.5 hover:border-line-strong hover:shadow-lg"
            >
              <Link
                href={`/editor/${portfolio.id}`}
                className="block p-5"
                aria-label={`Open ${portfolio.title} in the editor`}
              >
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-sm font-bold text-brand-500"
                  >
                    {(portfolio.title.trim()[0] ?? "P").toUpperCase()}
                  </span>
                  <h2 className="pr-14 font-medium text-fg">{portfolio.title}</h2>
                </div>
                <p className="mt-3 text-xs text-fg-faint">
                  Updated {formatDate(portfolio.updatedAt)}
                </p>
              </Link>
              <button
                type="button"
                onClick={() => remove(portfolio.id)}
                aria-label={`Delete ${portfolio.title}`}
                className="absolute right-3 top-3 rounded-md px-2 py-1 text-xs text-fg-faint transition hover:text-red-400"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <p className="mt-12 text-xs text-fg-faint">
        Portfolios live in this browser's storage. Clearing site data removes them; an
        exported site always keeps its own copy.
      </p>
    </main>
  );
}
