"use client";

import { AppImage as Image } from "@/components/app-image";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface ProductCardProps {
  slug?: string;
  name: string;
  image: string;
  price: number;
  originalPrice?: number;
  category?: string;
  available?: boolean;
  onAdd?: () => void;
}

export function ProductCard({
  slug,
  name,
  image,
  price,
  originalPrice,
  category,
  available = true,
  onAdd,
}: ProductCardProps) {
  const productHref = slug ? `/producto/${slug}` : undefined;
  const discountPercent =
    originalPrice !== undefined && originalPrice > price
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : null;

  return (
    <Card className="flex h-full w-full min-w-0 flex-col gap-0 overflow-hidden rounded-2xl border-border/70 bg-card py-0 shadow-sm transition-shadow hover:shadow-md">
      <div className="relative aspect-square overflow-hidden bg-muted/60">
        {productHref ? (
          <Link
            href={productHref}
            className="absolute inset-0"
            aria-label={`Ver ${name}`}
          >
            <Image
              src={image}
              alt={name}
              fill
              sizes="(max-width: 640px) 45vw, (max-width: 1023px) 30vw, 240px"
              className="object-cover transition-transform duration-300 hover:scale-105"
            />
          </Link>
        ) : (
          <Image
            src={image}
            alt={name}
            fill
            sizes="(max-width: 640px) 45vw, (max-width: 1023px) 30vw, 240px"
            className="object-cover"
          />
        )}

        {discountPercent !== null && (
          <Badge className="absolute left-2 top-2 h-auto rounded-full bg-brand-yellow px-2.5 py-1 text-[10px] font-bold uppercase text-stone-900 shadow-sm hover:bg-brand-yellow">
            -{discountPercent}%
          </Badge>
        )}
        <Badge
          variant="secondary"
          className="absolute right-2 top-2 h-auto rounded-full bg-white/90 px-2 py-1 text-[10px] font-semibold text-green-800 shadow-sm"
        >
          {available ? "Disponible" : "Agotado"}
        </Badge>
      </div>

      <CardContent className="flex flex-1 flex-col gap-2 border-t border-border p-3 sm:p-4">
        {category && (
          <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            {category}
          </span>
        )}
        <h3 className="line-clamp-2 min-h-10 text-sm font-semibold text-foreground">
          {productHref ? (
            <Link href={productHref} className="hover:text-primary">
              {name}
            </Link>
          ) : (
            name
          )}
        </h3>
        <div className="flex flex-wrap items-baseline gap-2">
          <span className="font-mono text-base font-bold text-primary">
            ${price.toFixed(2)}
          </span>
          {originalPrice !== undefined && (
            <span className="font-mono text-xs text-muted-foreground line-through">
              ${originalPrice.toFixed(2)}
            </span>
          )}
        </div>
        <Button
          type="button"
          disabled={!available}
          onClick={onAdd}
          aria-label={`Añadir ${name} al pedido`}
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
