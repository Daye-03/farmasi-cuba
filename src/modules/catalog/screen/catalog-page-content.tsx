"use client";

import { CatalogScreen } from "./catalog-screen";
import { useProducts } from "@/hooks/use-products";

export function CatalogPageContent({
  initialCategory,
  initialQuery = "",
}: {
  initialCategory?: string;
  initialQuery?: string;
}) {
  const { products, categories, loading, error } = useProducts();

  if (loading) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center">
        <p className="text-muted-foreground">Cargando catálogo…</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center">
        <p className="text-destructive">{error}</p>
      </main>
    );
  }

  return (
    <CatalogScreen
      products={products}
      categories={categories}
      initialCategory={initialCategory}
      initialQuery={initialQuery}
    />
  );
}
