
import Image from "next/image";
import { Plus } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface CatalogPreviewCardProps {
  name: string;
  category: string;
  image: string;
  price: number;
  available?: boolean;
  onAdd?: () => void;
}

export function CatalogPreviewCard({
  name,
  category,
  image,
  price,
  available = true,
  onAdd,
}: CatalogPreviewCardProps) {
  return (
    <Card className="flex h-full flex-col gap-0 overflow-hidden rounded-xl py-0">
      {/* Imagen */}
      <div className="relative aspect-square overflow-hidden bg-muted">
        <Image
          src={image}
          alt={name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1023px) 33vw, 25vw"
          className="object-cover transition-transform duration-300 hover:scale-105"
        />
      </div>

      {/* Información */}
      <CardContent className="flex flex-1 flex-col gap-1.5 p-3">
        <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
          {category}
        </span>

        <h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-snug text-foreground">
          {name}
        </h3>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
          <span className="font-mono text-sm font-bold text-primary">
            ${price.toFixed(2)}
          </span>

          <span
            className={`text-[10px] font-medium ${
              available ? "text-green-700" : "text-muted-foreground"
            }`}
          >
            {available ? "Disponible" : "Agotado"}
          </span>
        </div>

        {/* Añadir al pedido */}
        <Button
          type="button"
          disabled={!available}
          onClick={onAdd}
          className="mt-2 w-full rounded-full"
          size="sm"
        >
          <Plus size={15} />
          Añadir
        </Button>
      </CardContent>
    </Card>
  );
}
