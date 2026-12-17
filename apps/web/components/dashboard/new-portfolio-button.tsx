"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { TemplateSummary } from "@pf/templates";
import { createLocalPortfolio } from "@/lib/local-portfolios";
import { TemplateGallery } from "./template-gallery";

export function NewPortfolioButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [creatingId, setCreatingId] = useState<string | null>(null);

  function create(template: TemplateSummary): void {
    setCreatingId(template.id);
    const meta = createLocalPortfolio({
      templateId: template.id,
      title: `${template.name} portfolio`,
      doc: template.create(),
    });
    router.push(`/editor/${meta.id}`);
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
        onSelect={(template) => create(template)}
        busyId={creatingId}
      />
    </div>
  );
}
