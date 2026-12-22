import { AppImage as Image } from "@/components/app-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Pencil, Tags, Trash2 } from "lucide-react";
import type { AdminCategory } from "../types";

interface CategoryListProps {
  categories: AdminCategory[];
  getProductCount: (categoryId: string) => number;
  onEdit: (category: AdminCategory) => void;
  onDelete: (category: AdminCategory) => void;
}

export function CategoryList({
  categories,
  getProductCount,
  onEdit,
  onDelete,
}: CategoryListProps) {
  return (
    <section aria-label="Lista de categorías">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-heading text-lg font-bold">
          Todas las categorías
        </h3>
        <span className="text-xs text-stone-500">
          {categories.length} resultados
        </span>
      </div>
      {categories.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => (
            <Card
              key={category.id}
              className="group gap-0 overflow-hidden rounded-2xl border-stone-200 bg-white py-0 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="relative aspect-[16/8] overflow-hidden bg-stone-100">
                <Image
                  src={category.image || "/images/categories/skincare.jpg"}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1279px) 50vw, 33vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <Badge
                  variant="secondary"
                  className="absolute left-3 top-3 h-auto rounded-full bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-stone-700 shadow-sm"
                >
                  Categoría
                </Badge>
              </div>
              <div className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <h4 className="truncate font-heading text-base font-bold">
                    {category.name}
                  </h4>
                  <p className="mt-1 text-xs text-stone-500">
                    {getProductCount(category.id)} productos
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label={`Editar ${category.name}`}
                    onClick={() => onEdit(category)}
                    className="size-9 rounded-lg text-stone-600 hover:border-[#b80035]/30 hover:bg-[#fff6f3] hover:text-[#b80035]"
                  >
                    <Pencil size={15} aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label={`Eliminar ${category.name}`}
                    onClick={() => onDelete(category)}
                    className="size-9 rounded-lg text-stone-500 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="flex min-h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white p-6 text-center">
          <Tags
            size={28}
            className="mb-3 text-stone-400"
            aria-hidden="true"
          />
          <h4 className="font-semibold">No hay categorías</h4>
          <p className="mt-1 text-sm text-stone-500">
            Prueba otra búsqueda o crea una nueva categoría.
          </p>
        </div>
      )}
    </section>
  );
}
