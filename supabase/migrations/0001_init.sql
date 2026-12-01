-- Portfolio Generator — initial schema (plan §12.1)
-- Apply with: supabase db push   (after `supabase link`)

create type portfolio_visibility as enum ('private', 'public');

create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  username     text unique check (username ~ '^[a-z0-9-]{3,30}$'),
  display_name text,
  avatar_url   text,
  created_at   timestamptz not null default now()
);

create table public.portfolios (
  id           uuid primary key default gen_random_uuid(),
  owner_id     uuid not null references auth.users (id) on delete cascade,
  slug         text unique check (slug ~ '^[a-z0-9-]{3,60}$'),
  title        text not null default 'Untitled portfolio',
  document     jsonb not null,
  visibility   portfolio_visibility not null default 'private',
  version      integer not null default 1,
  published_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index portfolios_owner_idx on public.portfolios (owner_id);

create table public.portfolio_versions (
  id           uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.portfolios (id) on delete cascade,
  document     jsonb not null,
  label        text,
  created_at   timestamptz not null default now()
);

create index portfolio_versions_pid_idx
  on public.portfolio_versions (portfolio_id, created_at desc);

-- Every update bumps `version`, which drives the editor's optimistic
-- concurrency check (plan §11.4).
create or replace function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  new.version = old.version + 1;
  return new;
end $$;

create trigger portfolios_updated_at
  before update on public.portfolios
  for each row execute function public.set_updated_at();

-- Auto-create a profile when a user signs up.
create or replace function public.handle_new_user() returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'full_name',
      split_part(new.email, '@', 1)
    )
  );
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
