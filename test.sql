-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE public.products (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  name_prod text,
  description_prod text,
  category_prod ARRAY,
  image text,
  available boolean,
  featured boolean,
  product_id uuid UNIQUE,
  price text CHECK (price IS NULL OR price ~ '^\d+(\.\d+)?$'::text),
  slug text UNIQUE,
  original_price numeric,
  stock_quantity integer NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  benefits ARRAY NOT NULL DEFAULT '{}'::text[],
  shades ARRAY NOT NULL DEFAULT '{}'::text[],
  category text,
  category_id uuid,
  display_order integer NOT NULL DEFAULT 0 CHECK (display_order >= 0),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT products_pkey PRIMARY KEY (id)
);
CREATE TABLE public.image (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  products_id uuid NOT NULL UNIQUE,
  image_url text,
  display_order smallint,
  CONSTRAINT image_pkey PRIMARY KEY (products_id),
  CONSTRAINT Products_image_products_id_fkey FOREIGN KEY (products_id) REFERENCES public.products(product_id),
  CONSTRAINT image_products_id_fkey FOREIGN KEY (products_id) REFERENCES public.products(product_id)
);
CREATE TABLE public.profiles (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  full_name text,
  role text,
  id_user uuid UNIQUE,
  CONSTRAINT profiles_pkey PRIMARY KEY (id),
  CONSTRAINT Profiles_id_user_fkey FOREIGN KEY (id_user) REFERENCES auth.users(id)
);
CREATE TABLE public.orders (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  user_id uuid,
  customer_name text NOT NULL,
  customer_phone text,
  customer_note text,
  status text NOT NULL DEFAULT 'pending'::text CHECK (status = ANY (ARRAY['pending'::text, 'confirmed'::text, 'preparing'::text, 'completed'::text, 'cancelled'::text])),
  subtotal numeric NOT NULL DEFAULT 0 CHECK (subtotal >= 0::numeric),
  whatsapp_url text,
  order_number text UNIQUE,
  discount_total numeric NOT NULL DEFAULT 0 CHECK (discount_total >= 0::numeric),
  total numeric NOT NULL CHECK (total >= 0::numeric),
  source text CHECK (source = ANY (ARRAY['web'::text, 'whatsapp'::text])),
  customer_id uuid,
  CONSTRAINT orders_pkey PRIMARY KEY (id),
  CONSTRAINT orders_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);
CREATE TABLE public.order_items (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  order_id bigint NOT NULL,
  product_id uuid NOT NULL,
  quantity integer NOT NULL CHECK (quantity > 0),
  shade text,
  unit_price numeric NOT NULL CHECK (unit_price >= 0::numeric),
  line_total numeric NOT NULL CHECK (line_total >= 0::numeric),
  product_name text NOT NULL DEFAULT ''::text,
  product_slug text,
  CONSTRAINT order_items_pkey PRIMARY KEY (id),
  CONSTRAINT order_items_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id),
  CONSTRAINT order_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(product_id)
);
CREATE TABLE public.categories (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  image_url text,
  display_order integer NOT NULL DEFAULT 0 CHECK (display_order >= 0),
  active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT categories_pkey PRIMARY KEY (id)
);
CREATE TABLE public.offers (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  type text NOT NULL CHECK (type = ANY (ARRAY['product'::text, 'bundle'::text])),
  discount_type text NOT NULL CHECK (discount_type = ANY (ARRAY['percent'::text, 'fixed'::text])),
  discount_value numeric NOT NULL CHECK (discount_value > 0::numeric),
  active boolean NOT NULL DEFAULT true,
  starts_at timestamp with time zone,
  ends_at timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT offers_pkey PRIMARY KEY (id)
);
CREATE TABLE public.offer_products (
  offer_id uuid NOT NULL,
  product_id uuid NOT NULL,
  CONSTRAINT offer_products_pkey PRIMARY KEY (offer_id, product_id),
  CONSTRAINT offer_products_offer_id_fkey FOREIGN KEY (offer_id) REFERENCES public.offers(id),
  CONSTRAINT offer_products_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(product_id)
);
CREATE TABLE public.store_settings (
  id smallint NOT NULL DEFAULT 1 CHECK (id = 1),
  store_name text NOT NULL,
  whatsapp_number text NOT NULL,
  instagram_url text,
  facebook_url text,
  delivery_info text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT store_settings_pkey PRIMARY KEY (id)
);
CREATE TABLE public.banners (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  badge text,
  title text NOT NULL,
  description text,
  image_url text,
  primary_action text,
  primary_href text,
  secondary_action text,
  secondary_href text,
  visible boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0 CHECK (display_order >= 0),
  starts_at timestamp with time zone,
  ends_at timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT banners_pkey PRIMARY KEY (id)
);