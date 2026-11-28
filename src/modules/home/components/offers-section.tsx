
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { ProductCard } from "@/components/products/product-card";

const featuredProducts = [
  {
    id: 1,
    name: "Crema facial hidratante",
    price: 12.50,
    originalPrice: 16.00,
    image: "/images/products/crema.jpg",
    badge: "OFERTA",
  },
  {
    id: 2,
    name: "Perfume para mujer",
    price: 18.00,
    image: "/images/products/producto2.jpg",
    badge: "NUEVO",
  },
  {
    id: 3,
    name: "Champú fortalecedor",
    price: 9.50,
    originalPrice: 12.00,
    image: "/images/products/serum.jpg",
    badge: "OFERTA",
  },
];

export function OffersSection() {
  const carouselRef = useRef<HTMLDivElement>(null);

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  // Comprueba si existe desplazamiento y actualiza las flechas
  const updateArrows = useCallback(() => {
    const element = carouselRef.current;

    if (!element) return;

    const hasOverflow = element.scrollWidth > element.clientWidth + 2;

    setCanScrollLeft(hasOverflow && element.scrollLeft > 2);

    setCanScrollRight(
      hasOverflow &&
      element.scrollLeft + element.clientWidth < element.scrollWidth - 2
    );
  }, []);

  useEffect(() => {
    const element = carouselRef.current;

    if (!element) return;

    updateArrows();

    element.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);

    const observer = new ResizeObserver(updateArrows);
    observer.observe(element);

    return () => {
      element.removeEventListener("scroll", updateArrows);
      window.removeEventListener("resize", updateArrows);
      observer.disconnect();
    };
  }, [updateArrows]);

  // Desplazamiento del carrusel
  const scrollCarousel = (direction: "left" | "right") => {
    const element = carouselRef.current;

    if (!element) return;

    element.scrollBy({
      left:
        direction === "left"
          ? -element.clientWidth * 0.8
          : element.clientWidth * 0.8,
      behavior: "smooth",
    });
  };

  return (
    <section className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-6 sm:px-6">

      {/* Encabezado */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="font-heading text-xl font-bold text-foreground sm:text-2xl">
            Ofertas y novedades
          </h2>

          <p className="text-sm text-muted-foreground">
            Descubre promociones y nuevos productos
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          {/* Flechas */}
          <div className="hidden items-center gap-2 sm:flex">
            <button
              type="button"
              onClick={() => scrollCarousel("left")}
              disabled={!canScrollLeft}
              aria-label="Ver productos anteriores"
              className="flex size-9 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronLeft size={20} />
            </button>

            <button
              type="button"
              onClick={() => scrollCarousel("right")}
              disabled={!canScrollRight}
              aria-label="Ver productos siguientes"
              className="flex size-9 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          <Link
            href="/catalogo"
            className="flex items-center gap-1 text-sm font-semibold text-primary transition-colors hover:underline"
          >
            Ver todas
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      {/* Franja informativa */}
      <div className="flex items-center gap-2 rounded-xl bg-brand-yellow/15 px-4 py-3">
        <Sparkles size={18} className="text-primary" />

        <p className="text-sm font-semibold text-foreground">
          Encuentra tus favoritos y descubre lo nuevo de Farmasi
        </p>
      </div>

      {/* Carrusel */}
      <div
        ref={carouselRef}
        className="flex items-stretch gap-4 overflow-x-auto scroll-smooth pb-3"
      >
        {featuredProducts.map((product) => (
          <div
            key={product.id}
            className="w-44 shrink-0 sm:w-48 lg:w-56"
          >
            <ProductCard
              name={product.name}
              image={product.image}
              price={product.price}
              originalPrice={product.originalPrice}
              badge={product.badge}
              available={true}
            />
          </div>
        ))}
      </div>

    </section>
  );
}
