-- Row Level Security (plan §12.2)
-- Owners can do anything to their own rows; the public can read published ones.

alter table public.profiles           enable row level security;
alter table public.portfolios         enable row level security;
alter table public.portfolio_versions enable row level security;

create policy "users manage own profile"
  on public.profiles
  for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "users manage own portfolios"
  on public.portfolios
  for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "anyone reads published portfolios"
  on public.portfolios
  for select
  using (visibility = 'public');

create policy "owners manage own versions"
  on public.portfolio_versions
  for all
  using (
    exists (
      select 1 from public.portfolios p
      where p.id = portfolio_id and p.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.portfolios p
      where p.id = portfolio_id and p.owner_id = auth.uid()
    )
  );

create policy "anyone reads published versions"
  on public.portfolio_versions
  for select
  using (
    exists (
      select 1 from public.portfolios p
      where p.id = portfolio_id and p.visibility = 'public'
    )
  );
