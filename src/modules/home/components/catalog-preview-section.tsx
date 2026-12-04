"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/products/product-card";
import { products } from "@/data/products";
import { useCart } from "@/modules/cart/cart-provider";

export function CatalogPreviewSection() {
  const { addItem } = useCart();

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

      <div className="grid grid-cols-2 items-stretch gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {products.slice(0, 4).map((product) => (
          <ProductCard
            key={product.id}
            slug={product.slug}
            name={product.name}
            category={product.category}
            image={product.image}
            price={product.price}
            originalPrice={product.originalPrice}
            badge={product.badge}
            onAdd={() => addItem(product.id)}
          />
        ))}
      </div>

      <div className="flex justify-center pt-1">
        <Link
          href="/catalogo"
          className="inline-flex min-h-10 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Ver catálogo completo
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
