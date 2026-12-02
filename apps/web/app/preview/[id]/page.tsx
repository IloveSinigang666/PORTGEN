import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { migrateDocument } from "@pf/schema";
import { Document } from "@pf/renderer";
import { MotionRuntime } from "@/components/portfolio/motion-runtime";
import { getSessionUser } from "@/lib/supabase/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Preview",
  robots: { index: false, follow: false },
};

// User data; always fresh.
export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

/** Full-page preview of the owner's current document (Phase 8). */
export default async function PreviewPage({ params }: PageProps) {
  const { id } = await params;

  if (!isSupabaseConfigured()) redirect("/dashboard");

  const supabase = await createClient();
  const user = await getSessionUser(supabase);
  if (!user) redirect("/login");

  // RLS enforces ownership; a foreign id simply returns no rows.
  const { data } = await supabase
    .from("portfolios")
    .select("document")
    .eq("id", id)
    .single();

  if (!data) notFound();

  const doc = migrateDocument(data.document);

  return (
    <main className="min-h-dvh">
      <Document doc={doc} mode="export" />
      <MotionRuntime doc={doc} />
    </main>
  );
}
