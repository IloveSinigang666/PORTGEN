import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { PortfolioDocument } from "@pf/schema";
import { Document } from "@pf/renderer";
import { exportModule } from "@/lib/export-bridge";

export const runtime = "nodejs";

/** Per-IP rate limit (plan §12.4, guest-first): 10 exports per minute. */
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 10;
const hits = new Map<string, number[]>();

function rateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  return false;
}

function clientKey(request: NextRequest): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

export async function POST(request: NextRequest) {
  if (rateLimited(clientKey(request))) {
    return NextResponse.json({ error: "Too many exports, try again in a minute" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  // Never render unvalidated JSON (plan §12.4).
  const parsed = PortfolioDocument.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid portfolio document" }, { status: 422 });
  }

  const { html, report } = await exportModule().exportHtml(
    parsed.data,
    <Document doc={parsed.data} mode="export" />,
  );

  return NextResponse.json({
    html,
    sizeBytes: report.totalBytes,
    summary: report.summary,
    withinBudget: report.withinBudget,
    warnings: report.warnings,
  });
}
