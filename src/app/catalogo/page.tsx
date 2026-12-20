"use client";

import { CatalogScreen } from "@/modules/catalog/screen/catalog-screen";
import { useProducts } from "@/hooks/use-products";

export default function CatalogoPage() {
  const { products, categories, loading, error } = useProducts();

  if (loading) {
    return (
      <main className="min-h-[65vh] flex items-center justify-center">
        <p className="text-muted-foreground">Cargando catálogo…</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-[65vh] flex items-center justify-center">
        <p className="text-destructive">{error}</p>
      </main>
    );
  }

  return (
    <CatalogScreen
      products={products}
      categories={categories}
    />
  );
}
