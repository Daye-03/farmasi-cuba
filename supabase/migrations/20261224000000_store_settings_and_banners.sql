-- Configuración de la tienda y banner principal.
create table if not exists public.store_settings (
  id smallint primary key default 1 check (id = 1),
  store_name text not null,
  whatsapp_number text not null,
  instagram_url text,
  facebook_url text,
  delivery_info text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  badge text,
  title text not null,
  description text,
  image_url text,
  primary_action text,
  primary_href text,
  secondary_action text,
  secondary_href text,
  visible boolean not null default false,
  display_order integer not null default 0 check (display_order >= 0),
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint banners_dates_check
    check (ends_at is null or starts_at is null or ends_at > starts_at)
);

alter table public.store_settings enable row level security;
alter table public.banners enable row level security;

grant select on public.store_settings, public.banners to anon, authenticated;
grant insert, update, delete on public.store_settings, public.banners to authenticated;

drop policy if exists "Public can read store settings" on public.store_settings;
create policy "Public can read store settings"
  on public.store_settings
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Staff can manage store settings" on public.store_settings;
create policy "Staff can manage store settings"
  on public.store_settings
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

drop policy if exists "Public can read visible banners" on public.banners;
create policy "Public can read visible banners"
  on public.banners
  for select
  to anon, authenticated
  using (
    visible = true
    and (starts_at is null or starts_at <= now())
    and (ends_at is null or ends_at >= now())
  );

drop policy if exists "Staff can manage banners" on public.banners;
create policy "Staff can manage banners"
  on public.banners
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

-- Datos iniciales para el panel y el hero de la tienda.
insert into public.store_settings (
  id,
  store_name,
  whatsapp_number,
  instagram_url,
  facebook_url,
  delivery_info
)
values (
  1,
  'Farmasi Cuba',
  '51121336',
  '',
  '',
  ''
)
on conflict (id) do nothing;

insert into public.banners (
  id,
  badge,
  title,
  description,
  image_url,
  primary_action,
  primary_href,
  secondary_action,
  secondary_href,
  visible,
  display_order
)
values (
  '00000000-0000-0000-0000-000000000001',
  'NUEVO STOCK · HASTA -25%',
  'Tu belleza FARMASI en Cuba',
  'Descubre tus productos favoritos de belleza y cuidado personal. Elige lo que necesitas y solicita tu pedido fácilmente por WhatsApp.',
  '/images/banner.jpg',
  'Explorar catálogo',
  '/catalogo',
  null,
  null,
  true,
  0
)
on conflict (id) do nothing;
