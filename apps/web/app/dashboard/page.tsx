import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { NewPortfolioButton } from "@/components/dashboard/new-portfolio-button";
import { getSessionUser } from "@/lib/supabase/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Dashboard" };

// Portfolios are user data — never cache a rendered dashboard.
export const dynamic = "force-dynamic";

interface PortfolioRow {
  id: string;
  title: string;
  slug: string | null;
  visibility: string;
  updated_at: string;
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default async function DashboardPage() {
  if (!isSupabaseConfigured()) {
    return (
      <main className="mx-auto max-w-xl px-6 py-24">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <div className="mt-6 rounded-xl border border-amber-500/40 bg-amber-500/10 p-5 text-sm">
          <p className="font-medium text-amber-200">Supabase is not configured yet.</p>
          <p className="mt-2 text-amber-100/80">
            Portfolios are stored in Supabase. Add{" "}
            <code className="rounded bg-black/30 px-1">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code className="rounded bg-black/30 px-1">
              NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
            </code>{" "}
            to <code className="rounded bg-black/30 px-1">apps/web/.env.local</code>, run the
            migrations in <code className="rounded bg-black/30 px-1">supabase/migrations</code>,
            then reload this page.
          </p>
        </div>
        <Link href="/" className="mt-8 inline-block text-sm text-neutral-400 hover:text-neutral-200">
          ← Back home
        </Link>
      </main>
    );
  }

  const supabase = await createClient();
  const user = await getSessionUser(supabase);
  if (!user) redirect("/login");

  const { data, error } = await supabase
    .from("portfolios")
    .select("id, title, slug, visibility, updated_at")
    .order("updated_at", { ascending: false });

  const portfolios = (data ?? []) as PortfolioRow[];

  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Your portfolios</h1>
          <p className="mt-1 text-sm text-neutral-400">
            Signed in as {user.email ?? user.id}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <NewPortfolioButton enabled={isSupabaseConfigured()} />
          <form action="/auth/signout" method="post">
            <button
              type="submit"
              className="rounded-lg border border-ink-700 px-4 py-2.5 text-sm text-neutral-300 transition hover:border-neutral-500"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>

      {error ? (
        <p role="alert" className="mt-8 rounded-lg border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">
          Could not load portfolios: {error.message}
        </p>
      ) : null}

      {!error && portfolios.length === 0 ? (
        <div className="mt-12">
          <div className="rounded-2xl border border-dashed border-line bg-panel/60 p-12 text-center">
            <span
              aria-hidden="true"
              className="mx-auto mb-4 block h-14 w-14 rounded-2xl bg-accent-soft"
            />
            <p className="text-lg font-medium text-fg">No portfolios yet</p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-fg-muted">
              Create your first one from a starter template, then edit sections, theme and
              animation — and export a finished site.
            </p>
          </div>
        </div>
      ) : null}

      {portfolios.length > 0 ? (
        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
          {portfolios.map((portfolio) => (
            <li
              key={portfolio.id}
              className="rounded-xl border border-line bg-panel transition hover:-translate-y-0.5 hover:border-line-strong hover:shadow-lg"
            >
              <Link
                href={`/editor/${portfolio.id}`}
                className="block p-5"
                aria-label={`Open ${portfolio.title} in the editor`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-sm font-bold text-brand-500"
                    >
                      {(portfolio.title.trim()[0] ?? "P").toUpperCase()}
                    </span>
                    <h2 className="font-medium text-fg">{portfolio.title}</h2>
                  </div>
                  <span className="rounded-full border border-line px-2 py-0.5 text-xs text-fg-muted">
                    {portfolio.visibility}
                  </span>
                </div>
                <p className="mt-3 text-xs text-fg-faint">
                  Updated {formatDate(portfolio.updated_at)}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </main>
  );
}
