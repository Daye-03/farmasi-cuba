"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ShoppingCart,
  Sparkles,
} from "lucide-react";
import { AppImage as Image } from "@/components/app-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useOffers, type PublicOffer } from "@/hooks/use-offers";
import { useCart } from "@/modules/cart/cart-provider";

function formatPrice(price: number) {
  return new Intl.NumberFormat("es-CU", {
    style: "currency",
    currency: "USD",
  }).format(price);
}

function OfferCard({
  offer,
  onAdd,
}: {
  offer: PublicOffer;
  onAdd: () => void;
}) {
  const firstProduct = offer.products[0];
  const originalTotal = offer.products.reduce(
    (total, product) => total + product.price,
    0,
  );
  const finalTotal = originalTotal * (1 - offer.discount / 100);
  const productLink = firstProduct?.slug
    ? `/producto/${firstProduct.slug}`
    : undefined;
  const image =
    offer.image ?? firstProduct?.image ?? "/images/banner.jpg";

  return (
    <Card className="flex h-full w-full min-w-0 flex-col gap-0 overflow-hidden rounded-2xl border-border/70 bg-card py-0 shadow-sm transition-shadow hover:shadow-md">
      <div className="relative aspect-square overflow-hidden bg-muted/60">
        {productLink ? (
          <Link
            href={productLink}
            className="absolute inset-0"
            aria-label={`Ver ${offer.name}`}
          >
            <Image
              src={image}
              alt={offer.name}
              fill
              sizes="(max-width: 640px) 45vw, 240px"
              className="object-cover transition-transform duration-300 hover:scale-105"
            />
          </Link>
        ) : (
          <Image
            src={image}
            alt={offer.name}
            fill
            sizes="(max-width: 640px) 45vw, 240px"
            className="object-cover"
          />
        )}

        <Badge className="absolute left-2 top-2 h-auto rounded-full bg-brand-yellow px-2.5 py-1 text-[10px] font-bold uppercase text-stone-900 shadow-sm hover:bg-brand-yellow">
          -{offer.discount}%{" "}
          {offer.type === "combo" ? "COMBO" : "PROMO"}
        </Badge>
      </div>

      <CardContent className="flex flex-1 flex-col gap-2 border-t border-border p-3 sm:p-4">
        {firstProduct?.category && (
          <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            {firstProduct.category}
            {offer.products.length > 1
              ? ` · ${offer.products.length} productos`
              : ""}
          </span>
        )}

        <h3 className="line-clamp-2 min-h-10 text-sm font-semibold text-foreground">
          {productLink ? (
            <Link href={productLink} className="hover:text-primary">
              {offer.name}
            </Link>
          ) : (
            offer.name
          )}
        </h3>

        {offer.description && (
          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {offer.description}
          </p>
        )}

        <div className="flex flex-wrap items-baseline gap-2">
          <span className="font-mono text-base font-bold text-primary">
            {formatPrice(finalTotal)}
          </span>
          {originalTotal > 0 && (
            <span className="font-mono text-xs text-muted-foreground line-through">
              {formatPrice(originalTotal)}
            </span>
          )}
        </div>

        <Button
          type="button"
          onClick={onAdd}
          aria-label={`Añadir ${offer.name} al pedido`}
          className="mt-auto w-full rounded-full p-4"
          size="sm"
        >
          <ShoppingCart size={16} aria-hidden="true" />
          Añadir
        </Button>
      </CardContent>
    </Card>
  );
}

export function OffersSection() {
  const carouselRef = useRef<HTMLDivElement>(null);
  const { addItem } = useCart();
  const { offers, loading, error } = useOffers();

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
        element.scrollLeft + element.clientWidth < element.scrollWidth - 2,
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
  }, [updateArrows, offers.length, loading]);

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

  function addOfferToCart(offer: PublicOffer) {
    offer.products.forEach((product) => addItem(product.product_id));
  }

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
            <Button
              type="button"
              onClick={() => scrollCarousel("left")}
              disabled={!canScrollLeft}
              aria-label="Ver productos anteriores"
              variant="outline"
              size="icon"
              className="size-9 rounded-full"
            >
              <ChevronLeft size={20} />
            </Button>

            <Button
              type="button"
              onClick={() => scrollCarousel("right")}
              disabled={!canScrollRight}
              aria-label="Ver productos siguientes"
              variant="outline"
              size="icon"
              className="size-9 rounded-full"
            >
              <ChevronRight size={20} />
            </Button>
          </div>

          <Button
            nativeButton={false}
            render={<Link href="/catalogo" />}
            variant="link"
            size="sm"
            className="gap-1 px-0 text-primary"
          >
            Ver todas
            <ArrowRight size={16} />
          </Button>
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
      {loading ? (
        <p className="rounded-xl bg-muted/60 px-4 py-6 text-center text-sm text-muted-foreground">
          Cargando ofertas…
        </p>
      ) : error ? (
        <p className="rounded-xl bg-destructive/10 px-4 py-6 text-center text-sm text-destructive">
          {error}
        </p>
      ) : offers.length === 0 ? (
        <p className="rounded-xl bg-muted/60 px-4 py-6 text-center text-sm text-muted-foreground">
          No hay ofertas disponibles por ahora.
        </p>
      ) : (
        <div
          ref={carouselRef}
          className="flex items-stretch gap-4 overflow-x-auto scroll-smooth pb-3"
        >
          {offers.map((offer) => (
            <div
              key={offer.id}
              className="w-56 shrink-0 sm:w-60 lg:w-64"
            >
              <OfferCard
                offer={offer}
                onAdd={() => addOfferToCart(offer)}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
