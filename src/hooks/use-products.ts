"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export interface Product {
  id: string;
  product_id: string;
  slug: string;
  name_prod: string;
  category: string | null;
  price: string;
  original_price: number | null;
  image: string | null;
  available: boolean;
  featured: boolean;
  stock_quantity: number;
  benefits: string[];
  shades: string[];
  description_prod: string | null;
  category_prod: string | null;
  display_order: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  image_url: string | null;
  display_order: number;
  active: boolean;
}

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();

    async function load() {
      try {
        setLoading(true);
        const [prodRes, catRes] = await Promise.all([
          supabase
            .from("products")
            .select("*, product_image:image!Products_image_products_id_fkey(image_url)")
            .eq("available", true)
            .order("display_order", { ascending: true }),
          supabase
            .from("categories")
            .select("*")
            .eq("active", true)
            .order("display_order", { ascending: true }),
        ]);

        if (prodRes.error) throw prodRes.error;
        if (catRes.error) throw catRes.error;

        setProducts(
          (prodRes.data ?? []).map((product) => ({
            ...product,
            image: product.product_image?.image_url ?? product.image,
          })),
        );
        setCategories(catRes.data ?? []);
      } catch (err) {
        console.error("Error al cargar el catálogo de productos", err);
        setError("No se pudieron cargar los productos. Inténtalo de nuevo más tarde.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  return { products, categories, loading, error };
}

export function useProductBySlug(slug: string) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();

    async function load() {
      try {
        setLoading(true);
        const { data, error: err } = await supabase
          .from("products")
          .select("*, product_image:image!Products_image_products_id_fkey(image_url)")
          .eq("slug", slug)
          .single();

        if (err) throw err;
        setProduct({
          ...data,
          image: data.product_image?.image_url ?? data.image,
        });
      } catch (err) {
        console.error(`Error al cargar el producto con slug "${slug}"`, err);
        setError("No se pudo cargar el producto. Inténtalo de nuevo más tarde.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [slug]);

  return { product, loading, error };
}
