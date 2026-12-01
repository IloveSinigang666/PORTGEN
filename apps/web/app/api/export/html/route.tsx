import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { PortfolioDocument } from "@pf/schema";
import { Document } from "@pf/renderer";
import { exportModule } from "@/lib/export-bridge";
import { getSessionUser } from "@/lib/supabase/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

/** Per-user rate limit (plan §12.4): 10 exports per minute. */
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 10;
const hits = new Map<string, number[]>();

function rateLimited(userId: string): boolean {
  const now = Date.now();
  const recent = (hits.get(userId) ?? []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(userId, recent);
    return true;
  }
  recent.push(now);
  hits.set(userId, recent);
  return false;
}

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
  }

  const supabase = await createClient();
  const user = await getSessionUser(supabase);
  if (!user) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  if (rateLimited(user.id)) {
    return NextResponse.json({ error: "Too many exports — try again in a minute" }, { status: 429 });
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
