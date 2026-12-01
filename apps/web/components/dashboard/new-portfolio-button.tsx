"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { TEMPLATES } from "@pf/templates";
import { createClient } from "@/lib/supabase/client";

export function NewPortfolioButton({ enabled }: { enabled: boolean }) {
  const router = useRouter();
  const [creating, setCreating] = useState(false);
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

  async function create() {
    setCreating(true);
    setError(null);
    try {
      const template = TEMPLATES[0]!;
      const supabase = createClient();
      const { data, error: insertError } = await supabase
        .from("portfolios")
        .insert({
          title: `${template.name} portfolio`,
          document: template.create(),
        })
        .select("id")
        .single();

      if (insertError) {
        setError(insertError.message);
        setCreating(false);
        return;
      }

      router.push(`/editor/${data!.id}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong.");
      setCreating(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={() => void create()}
        disabled={creating}
        className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-60"
      >
        {creating ? "Creating…" : "New portfolio"}
      </button>
      {error ? (
        <span role="alert" className="text-xs text-red-400">
          {error}
        </span>
      ) : null}
    </div>
  );
}
