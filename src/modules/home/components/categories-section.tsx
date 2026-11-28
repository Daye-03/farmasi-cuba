
import Image from "next/image";
import Link from "next/link";

const categories = [
  {
    name: "Maquillaje",
    image: "/images/categories/maquillaje.jpg",
  },
  {
    name: "Skincare",
    image: "/images/categories/skincare.jpg",
  },
  {
    name: "Cabello",
    image: "/images/categories/cabello.jpg",
  },
  {
    name: "Perfumes",
    image: "/images/categories/perfumes.jpg",
  },
  {
    name: "Corporal",
    image: "/images/categories/corporal.jpg",
  },
  {
    name: "Nutriplus",
    image: "/images/categories/nutriplus.jpg",
  },
];

export function CategoriesSection() {
  return (
    <section className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-6 sm:px-6">

      {/* Encabezado */}
      <div className="flex items-baseline justify-between">
        <h2 className="font-heading text-xl font-bold text-foreground sm:text-2xl">
          ¿Qué estás buscando?
        </h2>

        <Link
          href="/catalogo"
          className="text-sm font-semibold text-primary transition-colors hover:underline"
        >
          Ver todo
        </Link>
      </div>

      {/* Categorías */}
      
<div className="flex w-full items-start justify-start gap-5 overflow-x-auto px-4 py-2 sm:justify-center sm:gap-6 lg:gap-12">
  {categories.map((category) => (
    <Link
      key={category.name}
      href={`/catalogo?categoria=${encodeURIComponent(category.name)}`}
      className="group flex w-16 shrink-0 flex-col items-center gap-2 lg:w-24"
    >
      <div className="relative h-16 w-16 overflow-hidden rounded-full bg-muted p-0.5 shadow-sm transition-transform duration-300 group-hover:scale-105 lg:h-24 lg:w-24">
        <Image
          src={category.image}
          alt={category.name}
          fill
          sizes="(max-width: 1023px) 64px, 96px"
          className="rounded-full object-cover"
        />
      </div>

      <span className="text-center text-xs font-medium text-foreground lg:text-sm">
        {category.name}
      </span>
    </Link>
  ))}
</div>

    </section>
  );
}
