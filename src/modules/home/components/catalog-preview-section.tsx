
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { CatalogPreviewCard } from "@/components/products/catalog-preview-card";
import { Button } from "@/components/ui/button";

const catalogProducts = [
  {
    id: 1,
    name: "VFX Pro Base",
    category: "Maquillaje",
    price: 16.50,
    image: "/images/products/crema.jpg",
  },
  {
    id: 2,
    name: "Labial Coral",
    category: "Maquillaje",
    price: 9.00,
    image: "/images/products/producto2.jpg",
  },
  {
    id: 3,
    name: "Gel Paprika",
    category: "Corporal",
    price: 14.00,
    image: "/images/products/images.jpg",
  },
  {
    id: 4,
    name: "Shampoo Ajo",
    category: "Cabello",
    price: 15.00,
    image: "/images/products/jabon.webp",
  },
  {
    id: 5,
    name: "Nutriplus Café",
    category: "Nutriplus",
    price: 19.90,
    image: "/images/products/producto4.jpg",
  },
  {
    id: 6,
    name: "Perfume Hera",
    category: "Perfumes",
    price: 26.00,
    image: "/images/products/producto3.jpg",
  },
  {
    id: 7,
    name: "Crema Caléndula",
    category: "Skincare",
    price: 13.50,
    image: "/images/products/crema.jpg",
  },
];

export function CatalogPreviewSection() {
  return (
    <section
      id="catalogo"
      className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-6 sm:px-6"
    >
      {/* Encabezado */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="font-heading text-xl font-bold text-foreground sm:text-2xl">
            Explora nuestro catálogo
          </h2>

          <p className="text-sm text-muted-foreground">
            Una selección de nuestros productos
          </p>
        </div>

        <Link
          href="/catalogo"
          className="hidden shrink-0 items-center gap-1 text-sm font-semibold text-primary transition-colors hover:underline sm:flex"
        >
          Ver catálogo
          <ArrowRight size={16} />
        </Link>
      </div>

      {/* Productos */}
      <div className="grid grid-cols-2 items-stretch gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {catalogProducts.map((product) => (
          <CatalogPreviewCard
            key={product.id}
            name={product.name}
            category={product.category}
            image={product.image}
            price={product.price}
            available={true}
          />
        ))}
      </div>

      {/* Acceso al catálogo completo */}
      <div className="flex justify-center pt-2">

        <Button className="rounded-full py-4 px-6">
            <Link
            href="/catalogo"
            className="inline-flex items-center justify-center gap-1"
            >
            Ver catálogo completo
            <ArrowRight size={17} />
            </Link>
        </Button>
      </div>
    </section>
  );
}
