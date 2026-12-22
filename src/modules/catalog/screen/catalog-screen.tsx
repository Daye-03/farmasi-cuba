"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, PackageSearch, ShoppingBag } from "lucide-react";
import { ProductCard } from "@/components/products/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/modules/cart/cart-provider";
import type { Product, Category } from "@/hooks/use-products";

interface CatalogScreenProps {
  products: Product[];
  categories: Category[];
  initialCategory?: string;
  initialQuery?: string;
}

const allCategory = "Todos";

function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es");
}

export function CatalogScreen({
  products,
  categories,
  initialCategory,
  initialQuery = "",
}: CatalogScreenProps) {
  const [activeCategory, setActiveCategory] = useState(
    categories.find((category) => category.name === initialCategory)?.name ??
      allCategory,
  );
  const [query, setQuery] = useState(initialQuery);
  const { addItem, itemCount } = useCart();

  const filteredProducts = useMemo(() => {
    const queryTerms = normalizeText(query.trim())
      .split(/\s+/)
      .filter(Boolean);

    return products.filter((product) => {
      const matchesCategory =
        activeCategory === allCategory ||
        product.category === activeCategory;
      const searchableText = normalizeText(
        `${product.name_prod} ${product.category ?? ""} ${product.description_prod ?? ""}`,
      );
      const matchesQuery = queryTerms.every((term) =>
        searchableText.includes(term),
      );
      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, query, products]);

  const filterOptions = [allCategory, ...categories.map(({ name }) => name)];

  function renderFilterButton(category: string, mobile = false) {
    const isActive = activeCategory === category;
    return (
      <Button
        key={category}
        type="button"
        variant={isActive ? "default" : "outline"}
        aria-pressed={isActive}
        onClick={() => setActiveCategory(category)}
        size="sm"
        className={`${
          mobile
            ? "shrink-0 rounded-full px-4 py-2 text-sm"
            : "w-full rounded-xl px-4 py-3 text-left text-sm"
        } h-auto justify-start font-semibold transition-colors ${
          mobile ? "justify-center" : ""
        }`}
      >
        {category}
      </Button>
    );
  }

  return (
    <main className="min-h-[65vh] pb-24 sm:pb-10">
      <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:pt-10">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-primary">
              Catálogo Farmasi Cuba
            </p>
            <h1 className="font-heading text-2xl font-bold sm:text-3xl">
              Encuentra tus favoritos
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
              Explora todas las líneas y añade productos a tu solicitud de
              WhatsApp.
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-brand-yellow px-3 py-1.5 text-xs font-bold text-stone-900 sm:text-sm">
            {filteredProducts.length} productos
          </span>
        </div>

        <label className="mb-5 flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-2 shadow-sm sm:hidden">
          <PackageSearch
            size={18}
            className="shrink-0 text-primary"
            aria-hidden="true"
          />
          <span className="sr-only">Buscar en el catálogo</span>
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar un producto..."
            className="h-9 w-full border-0 bg-transparent px-0 text-sm shadow-none outline-none focus-visible:border-0 focus-visible:ring-0"
          />
        </label>

        <div className="mb-5 flex gap-2 overflow-x-auto pb-2 sm:hidden">
          {filterOptions.map((category) =>
            renderFilterButton(category, true),
          )}
        </div>

        <div className="grid gap-6 sm:grid-cols-[190px_minmax(0,1fr)] lg:grid-cols-[230px_minmax(0,1fr)]">
          <aside className="hidden sm:block">
            <div className="sticky top-28 rounded-2xl border border-border/70 bg-muted/40 p-3">
              <h2 className="px-3 py-2 font-heading text-base font-bold">
                Categorías
              </h2>
              <div className="flex flex-col gap-1">
                {filterOptions.map((category) =>
                  renderFilterButton(category),
                )}
              </div>
            </div>
          </aside>

          <div className="min-w-0">
            <div className="mb-4 hidden items-center justify-between gap-4 sm:flex">
              <p className="text-sm text-muted-foreground">
                {activeCategory === allCategory
                  ? "Todos los productos disponibles"
                  : `Línea ${activeCategory}`}
              </p>
              <label className="flex w-64 items-center gap-2 rounded-full border border-border bg-card px-3 py-1">
                <PackageSearch
                  size={17}
                  className="shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span className="sr-only">Buscar productos</span>
                <Input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Buscar productos..."
                  className="h-9 w-full border-0 bg-transparent px-0 text-sm shadow-none outline-none focus-visible:border-0 focus-visible:ring-0"
                />
              </label>
            </div>

            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-2 items-stretch gap-3 md:grid-cols-3 md:gap-4">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.product_id}
                    slug={product.slug}
                    name={product.name_prod}
                    category={product.category ?? ""}
                    image={product.image ?? "/images/products/placeholder.jpg"}
                    price={parseFloat(product.price) || 0}
                    originalPrice={product.original_price ?? undefined}
                    onAdd={() => addItem(product.product_id)}
                  />
                ))}
              </div>
            ) : (
              <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card p-8 text-center">
                <PackageSearch
                  size={36}
                  className="mb-3 text-muted-foreground"
                  aria-hidden="true"
                />
                <h2 className="font-heading text-lg font-bold">
                  No encontramos productos
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Prueba con otro nombre o cambia la categoría.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  className="mt-4 rounded-full"
                  onClick={() => {
                    setQuery("");
                    setActiveCategory(allCategory);
                  }}
                >
                  Ver todos los productos
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="fixed inset-x-4 bottom-4 z-30 mx-auto flex max-w-lg items-center justify-between rounded-full border border-border/70 bg-card/95 p-2 shadow-lg backdrop-blur sm:hidden">
        <Button
          nativeButton={false}
          render={<Link href="/pedido" />}
          variant="ghost"
          size="sm"
          className="gap-2 rounded-full px-3"
        >
          <ShoppingBag size={18} className="text-primary" aria-hidden="true" />
          Mi pedido ({itemCount})
        </Button>
        <Button
          nativeButton={false}
          render={<Link href="/pedido" />}
          size="sm"
          className="gap-1 rounded-full px-4"
        >
          Continuar
          <ArrowRight size={16} aria-hidden="true" />
        </Button>
      </div>
    </main>
  );
}
