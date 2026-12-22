import { AppImage as Image } from "@/components/app-image";
import { Pencil, Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { AdminProductWithImages } from "../actions";

interface TableProductProps {
  products: AdminProductWithImages[];
  getCategoryName: (categoryId: string | null) => string;
  formatPrice: (price: number) => string;
  onToggle: (productId: string, field: "available" | "featured") => void;
  onEdit: (product: AdminProductWithImages) => void;
  onDelete: (product: AdminProductWithImages) => void;
}

export function TableProduct({
  products,
  getCategoryName,
  formatPrice,
  onToggle,
  onEdit,
  onDelete,
}: TableProductProps) {
  return (
    <>
      {/* Vista tabla (xl+) */}
      <div className="hidden min-h-0 flex-1 overflow-auto xl:block">
        <Table className="min-w-[850px] text-left">
          <TableHeader className="bg-stone-50 text-[10px] font-bold uppercase tracking-wider text-stone-500">
            <TableRow>
              <TableHead className="px-5 py-3">Producto</TableHead>
              <TableHead className="px-4 py-3">Categoría</TableHead>
              <TableHead className="px-4 py-3">Precio</TableHead>
              <TableHead className="px-4 py-3">Disponibilidad</TableHead>
              <TableHead className="px-4 py-3">Destacado</TableHead>
              <TableHead className="px-5 py-3 text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-stone-100">
            {products.map((product) => (
              <TableRow
                key={product.product_id}
                className="transition-colors hover:bg-stone-50/70"
              >
                <TableCell className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <ProductThumbnail product={product} />
                    <div className="min-w-0">
                      <p className="max-w-56 truncate text-sm font-semibold">
                        {product.name_prod}
                      </p>
                      <p className="mt-0.5 max-w-56 truncate text-xs text-stone-500">
                        {product.description_prod}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="px-4 py-3">
                  <Badge
                    variant="secondary"
                    className="h-auto rounded-full bg-stone-100 px-2 py-1 text-[10px] font-semibold text-stone-600"
                  >
                    {getCategoryName(product.category_id)}
                  </Badge>
                </TableCell>
                <TableCell className="px-4 py-3 font-mono text-sm font-semibold">
                  {formatPrice(Number(product.price))}
                </TableCell>
                <TableCell className="px-4 py-3">
                  <AvailabilityToggle
                    available={product.available}
                    onClick={() => onToggle(product.product_id, "available")}
                  />
                </TableCell>
                <TableCell className="px-4 py-3">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-pressed={product.featured}
                    aria-label={`${product.featured ? "Quitar de" : "Añadir a"} destacados: ${product.name_prod}`}
                    onClick={() => onToggle(product.product_id, "featured")}
                    className={`size-9 rounded-lg transition-colors ${
                      product.featured
                        ? "bg-amber-50 text-amber-600"
                        : "text-stone-300 hover:bg-stone-100 hover:text-stone-500"
                    }`}
                  >
                    <Star
                      size={17}
                      fill={product.featured ? "currentColor" : "none"}
                      aria-hidden="true"
                    />
                  </Button>
                </TableCell>
                <TableCell className="px-5 py-3">
                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => onEdit(product)}
                      aria-label={`Editar ${product.name_prod}`}
                      className="h-9 rounded-lg px-3 text-xs font-semibold hover:border-[#b80035]/30 hover:bg-[#fff6f3] hover:text-[#b80035]"
                    >
                      <Pencil size={14} aria-hidden="true" />
                      Editar
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => onDelete(product)}
                      aria-label={`Eliminar ${product.name_prod}`}
                      className="size-9 rounded-lg text-stone-500 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Vista móvil (xl-) */}
      <div className="divide-y divide-stone-100 xl:hidden">
        {products.map((product) => (
          <article key={product.product_id} className="flex gap-3 p-4">
            <ProductThumbnail product={product} large />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h4 className="truncate text-sm font-semibold">
                    {product.name_prod}
                  </h4>
                  <p className="mt-1 font-mono text-sm font-bold text-[#b80035]">
                    {formatPrice(Number(product.price))}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label={`Editar ${product.name_prod}`}
                    onClick={() => onEdit(product)}
                    className="size-9 rounded-lg text-stone-600"
                  >
                    <Pencil size={15} aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label={`Eliminar ${product.name_prod}`}
                    onClick={() => onDelete(product)}
                    className="size-9 rounded-lg text-stone-500 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </Button>
                </div>
              </div>
              <div className="mt-2">
                <Badge
                  variant="secondary"
                  className="h-auto rounded-full bg-stone-100 px-2 py-1 text-[10px] font-semibold text-stone-600"
                >
                  {getCategoryName(product.category_id)}
                </Badge>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <AvailabilityToggle
                  available={product.available}
                  onClick={() => onToggle(product.product_id, "available")}
                />
                <Button
                  type="button"
                  variant={product.featured ? "secondary" : "outline"}
                  aria-pressed={product.featured}
                  aria-label={`${product.featured ? "Quitar de" : "Añadir a"} destacados: ${product.name_prod}`}
                  onClick={() => onToggle(product.product_id, "featured")}
                  className={`h-8 rounded-full px-2.5 text-xs font-semibold ${
                    product.featured
                      ? "bg-amber-50 text-amber-700"
                      : "bg-stone-100 text-stone-500"
                  }`}
                >
                  <Star
                    size={13}
                    fill={product.featured ? "currentColor" : "none"}
                    aria-hidden="true"
                  />
                  {product.featured ? "Destacado" : "Destacar"}
                </Button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

/* ---------- Subcomponentes privados ---------- */

function ProductThumbnail({
  product,
  large = false,
}: {
  product: AdminProductWithImages;
  large?: boolean;
}) {
  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-xl bg-stone-100 ${
        large ? "size-[72px]" : "size-12"
      }`}
    >
      <Image
        src={product.image ?? "/images/products/placeholder.jpg"}
        alt=""
        fill
        sizes={large ? "72px" : "48px"}
        className="object-cover"
      />
    </div>
  );
}

function AvailabilityToggle({
  available,
  onClick,
}: {
  available: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      type="button"
      variant="secondary"
      aria-pressed={available}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[10px] font-bold transition-colors ${
        available
          ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
          : "bg-stone-100 text-stone-500 hover:bg-stone-200"
      }`}
    >
      <span
        className={`size-1.5 rounded-full ${
          available ? "bg-emerald-500" : "bg-stone-400"
        }`}
      />
      {available ? "Disponible" : "No disponible"}
    </Button>
  );
}
