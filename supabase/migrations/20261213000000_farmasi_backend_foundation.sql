-- Farmasi Cuba backend foundation
-- Run with: supabase db push --linked

create schema if not exists private;
revoke all on schema private;

alter table public.products
  add column if not exists slug text,
  add column if not exists original_price numeric(12,2),
  add column if not exists stock_quantity integer not null default 0,
  add column if not exists benefits text[] not null default '{}'::text[],
  add column if not exists shades text[] not null default '{}'::text[],
  add column if not exists category text;

-- Keep the existing category_prod column compatible while exposing a simple category name.
update public.products
set slug = lower(regexp_replace(trim(name_prod), '[^a-zA-Z0-9]+', '-', 'g'))
where slug is null and name_prod is not null;

update public.products
set slug = trim(both '-' from slug)
where slug is not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'products_slug_unique'
      and conrelid = 'public.products'::regclass
  ) then
    alter table public.products
      add constraint products_slug_unique unique (slug);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'products_stock_quantity_check'
      and conrelid = 'public.products'::regclass
  ) then
    alter table public.products
      add constraint products_stock_quantity_check
      check (stock_quantity >= 0);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'products_price_check'
      and conrelid = 'public.products'::regclass
  ) then
    alter table public.products
      add constraint products_price_check
      check (price is null or price ~ '^\d+(\.\d+)?$');
  end if;
end $$;

create index if not exists products_available_featured_idx
  on public.products (available, featured)
  where available = true;
create index if not exists products_category_idx
  on public.products (category);
create index if not exists products_slug_idx
  on public.products (slug);

-- Multiple product images; existing products_id is the foreign-key UUID.
do $$
begin
  if exists (
    select 1 from pg_constraint
    where conname = 'image_pkey'
      and conrelid = 'public.image'::regclass
  ) then
    alter table public.image drop constraint image_pkey;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'image_pkey'
      and conrelid = 'public.image'::regclass
  ) then
    alter table public.image add primary key (id);
  end if;

  if exists (
    select 1 from pg_constraint
    where conname = 'image_products_id_key'
      and conrelid = 'public.image'::regclass
  ) then
    alter table public.image drop constraint image_products_id_key;
  end if;
end $$;

create index if not exists image_products_id_display_order_idx
  on public.image (products_id, display_order);

-- Profiles: authorization belongs in app_metadata and is never inferred from user_metadata.
do $$
begin
  alter table public.profiles
    alter column role set default 'customer';

  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_id_user_unique'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_id_user_unique unique (id_user);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_role_check'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_role_check
      check (role in ('customer', 'admin', 'staff'));
  end if;
end $$;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id_user, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.email),
    'customer'
  )
  on conflict (id_user) do update
    set full_name = excluded.full_name;
  return new;
end;
$$;

revoke execute on function private.handle_new_user() from public, anon, authenticated;

do $$
begin
  if not exists (
    select 1 from pg_trigger
    where tgname = 'on_auth_user_created'
  ) then
    create trigger on_auth_user_created
      after insert on auth.users
      for each row execute function private.handle_new_user();
  end if;
end $$;

create table if not exists public.orders (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  user_id uuid references auth.users(id),
  customer_name text not null,
  customer_phone text,
  customer_note text,
  status text not null default 'pending',
  subtotal numeric(12,2) not null default 0,
  whatsapp_url text,
  constraint orders_status_check
    check (status in ('pending', 'confirmed', 'preparing', 'completed', 'cancelled')),
  constraint orders_subtotal_check check (subtotal >= 0)
);

create table if not exists public.order_items (
  id bigint generated always as identity primary key,
  order_id bigint not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(product_id),
  quantity integer not null,
  shade text,
  unit_price numeric(12,2) not null,
  line_total numeric(12,2) not null,
  constraint order_items_quantity_check check (quantity > 0),
  constraint order_items_price_check check (unit_price >= 0 and line_total >= 0)
);

create index if not exists orders_user_created_idx
  on public.orders (user_id, created_at desc);
create index if not exists orders_status_created_idx
  on public.orders (status, created_at desc);
create index if not exists order_items_order_idx
  on public.order_items (order_id);
create index if not exists order_items_product_idx
  on public.order_items (product_id);

-- RLS for public catalog.
alter table public.products enable row level security;
alter table public.image enable row level security;

create policy "Public can read available products"
  on public.products
  for select
  to anon, authenticated
  using (available = true);

create policy "Public can read product images"
  on public.image
  for select
  to anon, authenticated
  using (true);

-- Staff/admin product management through profiles.role.
create policy "Staff can manage products"
  on public.products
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

create policy "Staff can manage product images"
  on public.image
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

-- Profiles are visible only to their owner and manageable by no public client.
alter table public.profiles enable row level security;

create policy "Users can read own profile"
  on public.profiles
  for select
  to authenticated
  using (id_user = (select auth.uid()));

create policy "Users can update own display name"
  on public.profiles
  for update
  to authenticated
  using (id_user = (select auth.uid()))
  with check (id_user = (select auth.uid()));

-- Anonymous and signed-in customers can create orders. Owners and staff can read.
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

create policy "Anyone can create orders"
  on public.orders
  for insert
  to anon, authenticated
  with check (
    user_id is null
    or user_id = (select auth.uid())
  );

create policy "Customers and staff can read orders"
  on public.orders
  for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or exists (
      select 1 from public.profiles
      where id_user = (select auth.uid())
        and role in ('admin', 'staff')
    )
  );

create policy "Staff can update orders"
  on public.orders
  for update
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

create policy "Anyone can create order items"
  on public.order_items
  for insert
  to anon, authenticated
  with check (
    exists (
      select 1 from public.orders
      where id = order_id
        and (user_id is null or user_id = (select auth.uid()))
    )
  );

create policy "Customers and staff can read order items"
  on public.order_items
  for select
  to authenticated
  using (
    exists (
      select 1 from public.orders
      where id = order_id
        and (
          user_id = (select auth.uid())
          or exists (
            select 1 from public.profiles
            where id_user = (select auth.uid())
              and role in ('admin', 'staff')
          )
        )
    )
  );

-- Prevent users from changing their own role.
create or replace function private.prevent_profile_role_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role then
    raise exception 'Only administrators can change profile roles';
  end if;
  return new;
end;
$$;

revoke execute on function private.prevent_profile_role_change() from public, anon, authenticated;

do $$
begin
  if not exists (
    select 1 from pg_trigger
    where tgname = 'prevent_profile_role_change'
  ) then
    create trigger prevent_profile_role_change
      before update on public.profiles
      for each row execute function private.prevent_profile_role_change();
  end if;
end $$;

-- Public product image storage used by the admin product form.
insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'product-images',
  'product-images',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
)
on conflict (id) do update
set
  name = excluded.name,
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

alter table storage.objects enable row level security;

drop policy if exists "Public can read product images" on storage.objects;
create policy "Public can read product images"
  on storage.objects
  for select
  to public
  using (bucket_id = 'product-images');

drop policy if exists "Staff can upload product images" on storage.objects;
create policy "Staff can upload product images"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'product-images'
    and exists (
      select 1 from public.profiles
      where id_user = (select auth.uid())
        and role in ('admin', 'staff')
    )
  );

drop policy if exists "Staff can update product images" on storage.objects;
create policy "Staff can update product images"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'product-images'
    and exists (
      select 1 from public.profiles
      where id_user = (select auth.uid())
        and role in ('admin', 'staff')
    )
  )
  with check (
    bucket_id = 'product-images'
    and exists (
      select 1 from public.profiles
      where id_user = (select auth.uid())
        and role in ('admin', 'staff')
    )
  );

drop policy if exists "Staff can delete product images" on storage.objects;
create policy "Staff can delete product images"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'product-images'
    and exists (
      select 1 from public.profiles
      where id_user = (select auth.uid())
        and role in ('admin', 'staff')
    )
  );

-- Keep public API exposure explicit: this project now requires Data API opt-in.
-- In Supabase Dashboard, expose public.products, public.image, public.orders,
-- public.order_items and public.profiles if they are not exposed automatically.
