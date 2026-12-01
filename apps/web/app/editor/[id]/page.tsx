import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { migrateDocument } from "@pf/schema";
import { EditorShell } from "@/components/editor/EditorShell";
import { getSessionUser } from "@/lib/supabase/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Editor" };

// User data; also keeps the proxy refresh authoritative.
export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditorPage({ params }: PageProps) {
  const { id } = await params;

  if (!isSupabaseConfigured()) redirect("/dashboard");

  const supabase = await createClient();
  const user = await getSessionUser(supabase);
  if (!user) redirect("/login");

  // RLS enforces ownership; a foreign id simply returns no rows.
  const { data } = await supabase
    .from("portfolios")
    .select("id, title, document, version")
    .eq("id", id)
    .single();

  if (!data) notFound();

  const doc = migrateDocument(data.document);

  return (
    <EditorShell
      portfolioId={data.id}
      title={data.title}
      serverVersion={data.version as number}
      initialDoc={doc}
    />
  );
}
