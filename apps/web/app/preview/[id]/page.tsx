import type { Metadata } from "next";
import { LocalPreviewGate } from "@/components/portfolio/LocalPreviewGate";

export const metadata: Metadata = {
  title: "Preview",
  robots: { index: false, follow: false },
};

interface PageProps {
  params: Promise<{ id: string }>;
}

/** Full-page preview of the document stored on this device (guest-first). */
export default async function PreviewPage({ params }: PageProps) {
  const { id } = await params;
  return <LocalPreviewGate id={id} />;
}
