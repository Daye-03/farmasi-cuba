-- Ofertas y combos del catálogo.
create table if not exists public.offers (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) > 0),
  description text,
  type text not null check (type in ('product', 'bundle')),
  discount_type text not null default 'percent' check (discount_type in ('percent', 'fixed')),
  discount_value numeric(12,2) not null check (discount_value > 0),
  active boolean not null default true,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint offers_discount_percent_check
    check (discount_type <> 'percent' or discount_value <= 100),
  constraint offers_dates_check
    check (ends_at is null or starts_at is null or ends_at > starts_at)
);

create table if not exists public.offer_products (
  offer_id uuid not null references public.offers(id) on delete cascade,
  product_id uuid not null references public.products(product_id) on delete restrict,
  primary key (offer_id, product_id)
);

create index if not exists offer_products_product_id_idx
  on public.offer_products (product_id);

alter table public.offers enable row level security;
alter table public.offer_products enable row level security;

grant select on public.offers, public.offer_products to anon, authenticated;
grant insert, update, delete on public.offers, public.offer_products to authenticated;

drop policy if exists "Public can read active offers" on public.offers;
create policy "Public can read active offers"
  on public.offers
  for select
  to anon, authenticated
  using (active = true);

drop policy if exists "Public can read offer products" on public.offer_products;
create policy "Public can read offer products"
  on public.offer_products
  for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.offers
      where offers.id = offer_products.offer_id
        and offers.active = true
    )
  );

drop policy if exists "Staff can manage offers" on public.offers;
create policy "Staff can manage offers"
  on public.offers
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

drop policy if exists "Staff can manage offer products" on public.offer_products;
create policy "Staff can manage offer products"
  on public.offer_products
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
