
import Image from "next/image";
import { Plus } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface ProductCardProps {
  name: string;
  image: string;
  price: number;
  originalPrice?: number;
  badge?: string;
  available?: boolean;
  onAdd?: () => void;
}

export function ProductCard({
  name,
  image,
  price,
  originalPrice,
  badge,
  available = true,
  onAdd,
}: ProductCardProps) {
  return (
    <Card className="w-44 shrink-0 gap-0 rounded-2xl py-0 sm:w-48 lg:w-56">
      {/* Imagen */}
      <div className="relative aspect-square overflow-hidden bg-muted">
        <Image
          src={image}
          alt={name}
          fill
          sizes="(max-width: 640px) 176px, (max-width: 1023px) 192px, 224px"
          className="object-cover transition-transform duration-300 hover:scale-105"
        />

        {/* Etiqueta */}
        {badge && (
          <span className="absolute left-2 top-2 rounded-full bg-brand-yellow px-2.5 py-1 text-xs font-bold text-stone-900 shadow-sm">
            {badge}
          </span>
        )}

        {/* Disponibilidad */}
        <span
          className={`absolute right-2 top-2 rounded-full px-2 py-1 text-[10px] font-semibold ${
            available
              ? "bg-green-100 text-green-800"
              : "bg-muted text-muted-foreground"
          }`}
        >
          {available ? "Disponible" : "Agotado"}
        </span>

        {/* Añadir al pedido */}
        <Button
          type="button"
          size="icon"
          disabled={!available}
          onClick={onAdd}
          aria-label={`Añadir ${name} al pedido`}
          className="absolute bottom-2 right-2 size-9 rounded-full shadow-md"
        >
          <Plus size={19} />
        </Button>
      </div>

      {/* Información */}
      <CardContent className="flex flex-col gap-2 p-3">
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
      </CardContent>
    </Card>
  );
}
