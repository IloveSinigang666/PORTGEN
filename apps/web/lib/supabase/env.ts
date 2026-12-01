/**
 * Supabase connection details.
 *
 * The app is deliberately runnable *before* a Supabase project exists: the UI
 * shows a setup card instead of crashing, which keeps `pnpm dev` useful on day
 * one. Everything auth-related checks `isSupabaseConfigured()` first.
 */

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";

export const SUPABASE_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

export function isSupabaseConfigured(): boolean {
  return SUPABASE_URL.length > 0 && SUPABASE_PUBLISHABLE_KEY.length > 0;
}
