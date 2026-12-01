# Supabase

Schema, policies and (later) storage for Portfolio Generator.

## Setup

```bash
# 1. Install the CLI (once)
npm install -g supabase

# 2. Link this folder to your project
supabase login
supabase link --project-ref <your-project-ref>

# 3. Apply migrations
supabase db push
```

Or paste `migrations/0001_init.sql` and `migrations/0002_policies.sql` into the
SQL editor at supabase.com/dashboard, in order.

## After that

1. **Authentication → Providers**: enable Email (magic link), GitHub and Google.
   For OAuth you also need redirect URLs pointing at
   `https://<your-domain>/auth/callback`.
2. Copy the project URL and publishable key into `apps/web/.env.local`
   (see `apps/web/.env.example`).

## Files

| File | Purpose |
| --- | --- |
| `migrations/0001_init.sql` | `profiles`, `portfolios`, `portfolio_versions`, triggers |
| `migrations/0002_policies.sql` | Row Level Security |

## Notes

- `portfolios.version` is bumped by a trigger on every update; the editor uses
  it for optimistic concurrency when autosaving (plan §11.4).
- `handle_new_user()` creates a `profiles` row on signup, so the dashboard can
  show a display name without extra plumbing.
- Image storage (project screenshots, avatars) is intentionally out of scope
  for v1 — images are URL-based and proxied (plan §10.6). A storage bucket is
  a post-MVP addition.
