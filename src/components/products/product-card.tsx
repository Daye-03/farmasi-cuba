
import Image from "next/image";
import { ShoppingCart } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface ProductCardProps {
  name: string;
  image: string;
  price: number;
  originalPrice?: number;
  category?: string;
  badge?: string;
  available?: boolean;
  onAdd?: () => void;
}

export function ProductCard({
  name,
  image,
  price,
  originalPrice,
  category,
  badge,
  available = true,
  onAdd,
}: ProductCardProps) {
  return (
<Card className="flex h-full w-full min-w-0 flex-col gap-0 overflow-hidden rounded-2xl py-0">      {/* Imagen */}
      <div className="relative aspect-square overflow-hidden bg-muted">
        <Image
          src={image}
          alt={name}
          fill
          sizes="(max-width: 640px) 176px, (max-width: 1023px) 192px, 224px"
          className="object-cover transition-transform duration-300 hover:scale-105 shadow-2xl"
        />

        {badge && (
          <span className="absolute left-2 top-2 rounded-full bg-brand-yellow px-2.5 py-1 text-xs font-bold text-stone-900 shadow-sm">
            {badge}
          </span>
        )}

        <span
          className={`absolute right-2 top-2 rounded-full px-2 py-1 text-[10px] font-semibold ${
            available
              ? "bg-green-100 text-green-800"
              : "bg-muted text-muted-foreground"
          }`}
        >
          {available ? "Disponible" : "Agotado"}
        </span>
      </div>

      {/* Información */}
      <CardContent className="flex flex-1 flex-col gap-2 p-3 border-t border-border">
        {category && (
          <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            {category}
          </span>
        )}

        <h3 className="line-clamp-2 min-h-10 text-sm font-semibold text-foreground">
          {name}
        </h3>

        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-base font-bold text-foreground">
            ${price.toFixed(2)}
          </span>

          {originalPrice !== undefined && (
            <span className="font-mono text-xs text-muted-foreground line-through">
              ${originalPrice.toFixed(2)}
            </span>
          )}
        </div>

        {/* Botón */}
        <Button
          type="button"
          disabled={!available}
          onClick={onAdd}
          className="mt-auto w-full rounded-full"
          size="sm"
        >
          <ShoppingCart size={16} />
          Añadir
        </Button>
      </CardContent>
    </Card>
  );
}
