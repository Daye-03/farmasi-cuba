-- Imagen opcional para ofertas y combos.
alter table public.offers
  add column if not exists image text;
