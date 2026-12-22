"use client";

import Link from "next/link";
import { ImageOff } from "lucide-react";
import { AppImage as Image } from "@/components/app-image";
import { useProducts } from "@/hooks/use-products";

export function CategoriesSection() {
  const { categories, loading, error } = useProducts();

  return (
    <section className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-8 sm:px-6 lg:py-10">
      <div className="flex items-baseline justify-between">
        <h2 className="font-heading text-xl font-bold text-foreground sm:text-2xl">
          ¿Qué estás buscando?
        </h2>
        <Link
          href="/catalogo"
          className="text-sm font-semibold text-primary transition-colors hover:underline"
        >
          Ver categorías
        </Link>
      </div>

      {loading ? (
        <p className="rounded-xl bg-muted/60 px-4 py-6 text-center text-sm text-muted-foreground">
          Cargando categorías…
        </p>
      ) : error ? (
        <p className="rounded-xl bg-destructive/10 px-4 py-6 text-center text-sm text-destructive">
          {error}
        </p>
      ) : categories.length === 0 ? (
        <p className="rounded-xl bg-muted/60 px-4 py-6 text-center text-sm text-muted-foreground">
          No hay categorías disponibles por ahora.
        </p>
      ) : (
        <div className="flex w-full items-start gap-5 overflow-x-auto px-1 py-2 sm:justify-between sm:gap-6">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/catalogo?categoria=${encodeURIComponent(category.name)}`}
              className="group flex w-20 shrink-0 flex-col items-center gap-2 lg:w-28"
            >
              <div className="relative size-16 overflow-hidden rounded-full bg-muted shadow-sm transition-transform duration-300 group-hover:scale-105 lg:size-24">
                {category.image_url ? (
                  <Image
                    src={category.image_url}
                    alt=""
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex size-full items-center justify-center text-stone-400">
                    <ImageOff size={22} aria-hidden="true" />
                  </div>
                )}
              </div>
              <span className="text-center text-xs font-medium text-foreground lg:text-sm">
                {category.name}
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
