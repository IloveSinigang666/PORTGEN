import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

/**
 * One-time token landing point. Newer Supabase projects' default email
 * templates link to /auth/confirm?token_hash=...&type=magiclink instead of
 * the PKCE ConfirmationURL, so this route must exist or those links can
 * never sign anyone in. Verifies the token server-side (which persists the
 * session cookie), then continues to `next` (default: /dashboard). The PKCE
 * flow keeps using /auth/callback.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const token_hash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  // Same-origin paths only: `next` comes from the request URL and must not
  // be allowed to bounce a fresh session to an external site.
  const rawNext = searchParams.get("next") ?? "/dashboard";
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/dashboard";

  if (token_hash && type) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({
      type: type as EmailOtpType,
      token_hash,
    });
    if (!error) {
      return NextResponse.redirect(new URL(next, origin));
    }
  }

  return NextResponse.redirect(new URL("/login?error=auth", origin));
}
