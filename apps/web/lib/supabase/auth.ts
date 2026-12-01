import type { SupabaseClient } from "@supabase/supabase-js";

export interface SessionUser {
  id: string;
  email: string | null;
  name: string | null;
}

/**
 * Returns the *verified* session user, or null.
 *
 * Never use `auth.getSession()` for authorization decisions: it reads the
 * cookie without validating it (plan risk 8 / Supabase security guidance).
 * `getClaims()` verifies the JWT signature on every call.
 */
export async function getSessionUser(client: SupabaseClient): Promise<SessionUser | null> {
  const { data, error } = await client.auth.getClaims();
  if (error || !data) return null;

  const claims = data.claims as { sub?: string; email?: string; name?: string } | null;
  if (!claims?.sub) return null;

  return {
    id: claims.sub,
    email: claims.email ?? null,
    name: claims.name ?? null,
  };
}
