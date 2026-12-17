"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

const OAUTH_PROVIDERS = [
  { id: "github", label: "Continue with GitHub" },
  { id: "google", label: "Continue with Google" },
] as const;

export function LoginForm({
  initialError = null,
}: {
  /** Shown when the auth callback bounced here with ?error=auth. */
  initialError?: string | null;
}) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    initialError ? "error" : "idle",
  );
  const [message, setMessage] = useState<string | null>(initialError);

  if (!isSupabaseConfigured()) {
    return (
      <div className="mt-8 rounded-xl border border-amber-500/40 bg-amber-500/10 p-5 text-sm">
        <p className="font-medium text-amber-200">Supabase is not configured yet.</p>
        <ol className="mt-3 list-decimal space-y-1 pl-4 text-amber-100/80">
          <li>Create a project at supabase.com/dashboard.</li>
          <li>
            Copy <code className="rounded bg-black/30 px-1">apps/web/.env.example</code> to{" "}
            <code className="rounded bg-black/30 px-1">apps/web/.env.local</code>.
          </li>
          <li>Paste the project URL and publishable key, then restart the dev server.</li>
        </ol>
      </div>
    );
  }

  async function sendMagicLink(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setMessage(null);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
      },
    });

    if (error) {
      setStatus("error");
      // Supabase's built-in test email service allows ~2 emails per hour, so
      // rate-limit errors are common while testing. Translate the raw 429.
      setMessage(
        /rate limit|too many/i.test(error.message)
          ? "Too many sign-in emails requested. The test email service allows about 2 per hour — wait a while and try again, or configure custom SMTP in Supabase to lift the cap."
          : error.message,
      );
      return;
    }
    setStatus("sent");
    setMessage(`Check ${email} for your sign-in link.`);
  }

  async function signInWithProvider(provider: (typeof OAUTH_PROVIDERS)[number]["id"]) {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
      },
    });
  }

  return (
    <div className="mt-8 space-y-4">
      <form onSubmit={sendMagicLink} className="space-y-3">
        <label htmlFor="email" className="block text-sm font-medium text-neutral-300">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          className="w-full rounded-lg border border-ink-700 bg-ink-900 px-4 py-3 text-sm text-neutral-100 outline-none placeholder:text-neutral-600 focus:border-brand-500"
        />
        <button
          type="submit"
          disabled={status === "sending" || status === "sent"}
          className="w-full rounded-lg bg-brand-500 px-4 py-3 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-50"
        >
          {status === "sent" ? "Link sent" : status === "sending" ? "Sending…" : "Send magic link"}
        </button>
      </form>

      {message ? (
        <p
          role="status"
          className={`text-sm ${status === "error" ? "text-red-400" : "text-emerald-400"}`}
        >
          {message}
        </p>
      ) : null}

      <div className="flex items-center gap-3 text-xs text-neutral-600">
        <span className="h-px flex-1 bg-ink-700" />
        or
        <span className="h-px flex-1 bg-ink-700" />
      </div>

      {OAUTH_PROVIDERS.map((provider) => (
        <button
          key={provider.id}
          type="button"
          onClick={() => void signInWithProvider(provider.id)}
          className="w-full rounded-lg border border-ink-700 px-4 py-3 text-sm font-medium text-neutral-200 transition hover:border-neutral-500"
        >
          {provider.label}
        </button>
      ))}
    </div>
  );
}
