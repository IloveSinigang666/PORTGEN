"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { TEMPLATES } from "@pf/templates";
import { createClient } from "@/lib/supabase/client";

export function NewPortfolioButton({ enabled }: { enabled: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [creatingId, setCreatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!enabled) {
    return (
      <button
        type="button"
        disabled
        title="Configure Supabase to create portfolios"
        className="cursor-not-allowed rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white opacity-50"
      >
        New portfolio
      </button>
    );
  }

  async function create(templateId: string, templateName: string): Promise<void> {
    setCreatingId(templateId);
    setError(null);
    try {
      const template = TEMPLATES.find((entry) => entry.id === templateId)!;
      const supabase = createClient();

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setError("You must be signed in to create a portfolio.");
        setCreatingId(null);
        return;
      }

      const { data, error: insertError } = await supabase
        .from("portfolios")
        .insert({
          title: `${templateName} portfolio`,
          document: template.create(),
          owner_id: user.id,
        })
        .select("id")
        .single();

      if (insertError) {
        setError(insertError.message);
        setCreatingId(null);
        return;
      }

      router.push(`/editor/${data!.id}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong.");
      setCreatingId(null);
    }
  }

  return (
    <div className="relative flex flex-col items-end gap-2">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600"
      >
        New portfolio
      </button>

      {open ? (
        <div className="absolute right-0 top-12 z-20 w-80 rounded-xl border border-ink-700 bg-ink-900 p-2 shadow-2xl">
          {TEMPLATES.map((template) => (
            <button
              key={template.id}
              type="button"
              disabled={creatingId !== null}
              onClick={() => void create(template.id, template.name)}
              className="block w-full rounded-lg p-3 text-left transition hover:bg-ink-800 disabled:opacity-60"
            >
              <span className="block text-sm font-medium text-neutral-100">
                {creatingId === template.id ? "Creating…" : template.name}
              </span>
              <span className="mt-0.5 block text-xs text-neutral-400">{template.description}</span>
            </button>
          ))}
        </div>
      ) : null}

      {error ? (
        <span role="alert" className="text-xs text-red-400">
          {error}
        </span>
      ) : null}
    </div>
  );
}
