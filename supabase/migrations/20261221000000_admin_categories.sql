create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  image_url text,
  display_order integer not null default 0 check (display_order >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.categories enable row level security;

grant select on public.categories to anon, authenticated;
grant insert, update, delete on public.categories to authenticated;

drop policy if exists "Public can read active categories"
  on public.categories;
create policy "Public can read active categories"
  on public.categories
  for select
  to anon, authenticated
  using (active = true);

drop policy if exists "Staff can manage categories"
  on public.categories;
create policy "Staff can manage categories"
  on public.categories
  for all
  to authenticated
  using (
    exists (
      select 1 from public.profiles
      where id_user = (select auth.uid())
        and role in ('admin', 'staff')
    )
  )
  with check (
    exists (
      select 1 from public.profiles
      where id_user = (select auth.uid())
        and role in ('admin', 'staff')
    )
  );
