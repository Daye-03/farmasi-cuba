"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/products/product-card";
import { Button } from "@/components/ui/button";
import { useProducts } from "@/hooks/use-products";
import { useCart } from "@/modules/cart/cart-provider";

export function CatalogPreviewSection() {
  const { addItem } = useCart();
  const { products, loading, error } = useProducts();
  const previewProducts = products.slice(0, 4);

  return (
    <section
      id="catalogo"
      className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-8 sm:px-6 lg:py-10"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="font-heading text-xl font-bold text-foreground sm:text-2xl">
            Explora nuestro catálogo
          </h2>
          <p className="text-sm text-muted-foreground">
            Encuentra tus favoritos FARMASI
          </p>
        </div>
        <Link
          href="/catalogo"
          className="hidden shrink-0 items-center gap-1 text-sm font-semibold text-primary transition-colors hover:underline sm:flex"
        >
          Ver catálogo
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>

      {loading ? (
        <p className="rounded-xl bg-muted/60 px-4 py-6 text-center text-sm text-muted-foreground">
          Cargando productos…
        </p>
      ) : error ? (
        <p className="rounded-xl bg-destructive/10 px-4 py-6 text-center text-sm text-destructive">
          {error}
        </p>
      ) : previewProducts.length === 0 ? (
        <p className="rounded-xl bg-muted/60 px-4 py-6 text-center text-sm text-muted-foreground">
          No hay productos disponibles por ahora.
        </p>
      ) : (
        <div className="grid grid-cols-2 items-stretch gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {previewProducts.map((product) => (
            <ProductCard
              key={product.product_id}
              slug={product.slug}
              name={product.name_prod}
              category={product.category ?? ""}
              image={product.image ?? "/images/products/placeholder.jpg"}
              price={Number.parseFloat(product.price) || 0}
              originalPrice={product.original_price ?? undefined}
              available={product.available}
              onAdd={() => addItem(product.product_id)}
            />
          ))}
        </div>
      )}

      <div className="flex justify-center pt-1">
        <Button
          nativeButton={false}
          render={<Link href="/catalogo" />}
          size="sm"
          className="rounded-full p-5"
        >
          Ver catálogo completo
          <ArrowRight size={17} aria-hidden="true" />
        </Button>
      </div>
    </section>
  );
}
