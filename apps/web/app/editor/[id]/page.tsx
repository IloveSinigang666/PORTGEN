import type { Metadata } from "next";
import { LocalEditorGate } from "@/components/editor/LocalEditorGate";

export const metadata: Metadata = { title: "Editor" };

interface PageProps {
  params: Promise<{ id: string }>;
}

/**
 * Guest-first: the document lives in this browser's storage, so the page
 * only forwards the id to a client gate — there is no server copy to load
 * and nothing to authorize.
 */
export default async function EditorPage({ params }: PageProps) {
  const { id } = await params;
  return <LocalEditorGate id={id} />;
}
