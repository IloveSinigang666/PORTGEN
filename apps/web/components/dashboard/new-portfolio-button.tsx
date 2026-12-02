"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { TemplateSummary } from "@pf/templates";
import { createClient } from "@/lib/supabase/client";
import { TemplateGallery } from "./template-gallery";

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

  async function create(template: TemplateSummary): Promise<void> {
    setCreatingId(template.id);
    setError(null);
    try {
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
          title: `${template.name} portfolio`,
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
    <div className="flex flex-col items-end gap-2">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600"
      >
        New portfolio
      </button>

      <TemplateGallery
        open={open}
        onClose={() => setOpen(false)}
        onSelect={(template) => void create(template)}
        busyId={creatingId}
      />

      {error ? (
        <span role="alert" className="text-xs text-red-400">
          {error}
        </span>
      ) : null}
    </div>
  );
}
