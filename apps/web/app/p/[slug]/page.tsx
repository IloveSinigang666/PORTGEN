import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Document } from "@pf/renderer";
import { MotionRuntime } from "@/components/portfolio/motion-runtime";
import { getDemoDocument, getDemoMetadata } from "@/lib/demo-documents";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const meta = getDemoMetadata(slug);
  if (!meta) return { title: "Not found" };
  return { title: meta.title, description: meta.description };
}

/**
 * Hosted portfolio preview (plan §13.5). Renders the exact export renderer —
 * if this page looks right, the HTML export is right.
 */
export default async function PortfolioPage({ params }: PageProps) {
  const { slug } = await params;
  const doc = getDemoDocument(slug);
  if (!doc) notFound();

  return (
    <>
      <Document doc={doc} mode="export" />
      <MotionRuntime doc={doc} />
    </>
  );
}
