"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export interface PublicOfferProduct {
  product_id: string;
  slug: string;
  name_prod: string;
  price: number;
  original_price: number | null;
  image: string | null;
  category: string | null;
}

export interface PublicOffer {
  id: string;
  name: string;
  description: string;
  type: "combo" | "individual";
  discount: number;
  image: string | null;
  products: PublicOfferProduct[];
}

export function useOffers() {
  const [offers, setOffers] = useState<PublicOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    let active = true;

    async function load() {
      try {
        setLoading(true);
        const { data, error: offersError } = await supabase
          .from("offers")
          .select(
            "id, name, description, type, discount_type, discount_value, active, image, starts_at, ends_at, offer_products(product_id, products(product_id, slug, name_prod, price, original_price, image, category))",
          )
          .eq("active", true)
          .order("created_at", { ascending: false });

        if (offersError) throw offersError;

        const now = Date.now();
        const mappedOffers: PublicOffer[] = [];

        for (const offer of data ?? []) {
          const startsAt = offer.starts_at ? Date.parse(offer.starts_at) : null;
          const endsAt = offer.ends_at ? Date.parse(offer.ends_at) : null;
          if (startsAt !== null && Number.isFinite(startsAt) && startsAt > now) {
            continue;
          }
          if (endsAt !== null && Number.isFinite(endsAt) && endsAt < now) {
            continue;
          }

          const products: PublicOfferProduct[] = [];
          for (const item of offer.offer_products ?? []) {
            const product = Array.isArray(item.products)
              ? item.products[0]
              : item.products;
            if (!product) continue;

            products.push({
              product_id: product.product_id,
              slug: product.slug ?? "",
              name_prod: product.name_prod ?? "",
              price: Number(product.price) || 0,
              original_price:
                product.original_price != null
                  ? Number(product.original_price)
                  : null,
              image: product.image ?? null,
              category: product.category ?? null,
            });
          }

          if (products.length === 0) continue;

          mappedOffers.push({
            id: offer.id,
            name: offer.name,
            description: offer.description ?? "",
            type: offer.type === "bundle" ? "combo" : "individual",
            discount: Number(offer.discount_value) || 0,
            image: offer.image ?? null,
            products,
          });
        }

        if (active) {
          setOffers(mappedOffers);
          setError(null);
        }
      } catch (err) {
        console.error("Error al cargar las ofertas", err);
        if (active) {
          setError("No se pudieron cargar las ofertas. Inténtalo más tarde.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, []);

  return { offers, loading, error };
}
