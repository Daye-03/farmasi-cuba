"use client";

import { notFound } from "next/navigation";
import { useProductBySlug } from "@/hooks/use-products";
import { ProductDetailScreen } from "@/modules/products/screen/product-detail-screen";

interface ProductoClientProps {
  slug: string;
}

export function ProductoClient({ slug }: ProductoClientProps) {
  const { product, loading, error } = useProductBySlug(slug);

  if (loading) {
    return (
      <main className="min-h-[65vh] flex items-center justify-center">
        <p className="text-muted-foreground">Cargando producto…</p>
      </main>
    );
  }

  if (error || !product) notFound();

  return <ProductDetailScreen product={product} />;
}
