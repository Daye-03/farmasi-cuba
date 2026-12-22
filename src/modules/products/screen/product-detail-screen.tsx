"use client";

import { useState } from "react";
import { AppImage as Image } from "@/components/app-image";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingCart,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Product } from "@/hooks/use-products";
import { getWhatsAppUrl } from "@/lib/whatsapp";
import { useCart } from "@/modules/cart/cart-provider";
import { useStoreSettings } from "@/modules/store/store-settings-provider";

export function ProductDetailScreen({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  const [shade, setShade] = useState(
    product.shades?.[1] ?? product.shades?.[0] ?? "",
  );
  const { addItem } = useCart();
  const { whatsappNumber } = useStoreSettings();
  const orderName = shade ? `${product.name_prod} (${shade})` : product.name_prod;
  const price = parseFloat(product.price) || 0;
  const directOrderMessage = `${quantity}x ${orderName} - $${(price * quantity).toFixed(2)}`;
  const stockLabel =
    product.stock_quantity > 0 ? "Disponible" : "Últimas unidades";

  function addToOrder() {
    addItem(product.product_id, quantity, shade || undefined);
  }

  return (
    <main className="mx-auto min-h-[65vh] max-w-7xl px-4 pb-28 pt-5 sm:px-6 sm:pb-10 sm:pt-8">
      <Link
        href="/catalogo"
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft size={17} aria-hidden="true" />
        Volver al catálogo
      </Link>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(360px,0.9fr)] lg:gap-10">
        <div className="relative aspect-square overflow-hidden rounded-3xl bg-card shadow-sm">
          <Image
            src={product.image ?? "/images/products/placeholder.jpg"}
            alt={product.name_prod}
            fill
            priority
            sizes="(max-width: 1023px) 100vw, 55vw"
            className="object-cover"
          />
          {product.badge && (
            <Badge className="absolute left-4 top-4 h-auto rounded-full bg-brand-yellow px-4 py-2 text-xs font-bold uppercase text-stone-900 shadow-sm hover:bg-brand-yellow">
              {product.badge}
            </Badge>
          )}
        </div>

        <div className="flex flex-col gap-6 py-1 lg:py-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
              {product.category ?? ""}
            </p>
            <h1 className="mt-2 font-heading text-3xl font-bold leading-tight sm:text-4xl">
              {product.name_prod}
            </h1>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              {product.description_prod ?? ""}
            </p>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="font-mono text-3xl font-bold text-primary">
              ${price.toFixed(2)}
            </span>
            {product.original_price !== null && product.original_price !== undefined && (
              <>
                <span className="font-mono text-base text-muted-foreground line-through">
                  ${product.original_price.toFixed(2)}
                </span>
                <Badge className="h-auto rounded-full bg-brand-yellow/40 px-2.5 py-1 text-xs font-bold text-foreground hover:bg-brand-yellow/40">
                  Oferta
                </Badge>
              </>
            )}
          </div>

          <p className="text-sm font-semibold text-green-700">
            {stockLabel}
          </p>

          {product.shades && product.shades.length > 0 && (
            <fieldset>
              <legend className="mb-3 text-sm font-semibold">
                Elige tu tono{shade ? `: ${shade}` : ""}
              </legend>
              <div className="flex flex-wrap gap-2">
                {product.shades.map((option) => (
                  <Button
                    key={option}
                    type="button"
                    variant={shade === option ? "default" : "outline"}
                    aria-pressed={shade === option}
                    onClick={() => setShade(option)}
                    className="h-10 rounded-full px-4 text-sm font-medium"
                  >
                    {option}
                  </Button>
                ))}
              </div>
            </fieldset>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 rounded-full bg-muted p-1">
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Disminuir cantidad"
                onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                className="size-10 rounded-full bg-card shadow-sm"
              >
                <Minus size={16} aria-hidden="true" />
              </Button>
              <span className="w-9 text-center font-mono text-sm font-semibold tabular-nums">
                {quantity}
              </span>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Aumentar cantidad"
                onClick={() => setQuantity((current) => current + 1)}
                className="size-10 rounded-full bg-card shadow-sm"
              >
                <Plus size={16} aria-hidden="true" />
              </Button>
            </div>
            <Button
              type="button"
              onClick={addToOrder}
              className="hidden min-h-11 flex-1 rounded-full px-5 sm:inline-flex"
            >
              <ShoppingCart size={17} aria-hidden="true" />
              Añadir al pedido
            </Button>
            <Button
              nativeButton={false}
              render={<a href={getWhatsAppUrl(`Hola, quiero pedir ${directOrderMessage}`, whatsappNumber)} target="_blank" rel="noopener noreferrer" />}
              className="hidden min-h-11 rounded-full bg-brand-whatsapp px-5 !text-white hover:bg-brand-whatsapp/90 hover:!text-white sm:inline-flex"
            >
              Pedir directo
            </Button>
          </div>

          {/* {product.benefits && product.benefits.length > 0 && ( */}
            <section className="rounded-2xl bg-muted/60 p-5">
              <h2 className="mb-3 font-heading font-bold">
                ¿Por qué te va a encantar?
              </h2>
              <ul className="flex flex-col gap-3">
                {product.benefits.map((benefit) => (
                  <li
                    key={benefit}
                    className="flex items-start gap-2 text-sm text-muted-foreground"
                  >
                    <CheckCircle2
                      size={18}
                      className="mt-0.5 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    {benefit}
                  </li>
                ))}
              </ul>
            </section>
          {/* )} */}
        </div>
      </div>

      <div className="fixed inset-x-4 bottom-4 z-30 mx-auto flex max-w-lg gap-2 rounded-full border border-border/70 bg-card/95 p-2 shadow-lg backdrop-blur sm:hidden">
        <Button
          type="button"
          onClick={addToOrder}
          className="min-h-11 flex-1 rounded-full"
        >
          <ShoppingCart size={17} aria-hidden="true" />
          Añadir al pedido
        </Button>
        <Button
          nativeButton={false}
          render={<a href={getWhatsAppUrl(`Hola, quiero pedir ${directOrderMessage}`, whatsappNumber)} target="_blank" rel="noopener noreferrer" />}
          className="min-h-11 rounded-full bg-brand-whatsapp px-4 !text-white hover:bg-brand-whatsapp/90 hover:!text-white"
        >
          WhatsApp
        </Button>
      </div>
    </main>
  );
}
