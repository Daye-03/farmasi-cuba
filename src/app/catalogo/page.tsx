import { CatalogScreen } from "@/modules/catalog/screen/catalog-screen";

interface CatalogoProps {
  searchParams: Promise<{
    categoria?: string | string[];
    q?: string | string[];
  }>;
}

export default async function Catalogo({ searchParams }: CatalogoProps) {
  const params = await searchParams;
  const category = Array.isArray(params.categoria)
    ? params.categoria[0]
    : params.categoria;
  const query = Array.isArray(params.q) ? params.q[0] : params.q;

  return (
    <CatalogScreen
      key={`${category ?? ""}-${query ?? ""}`}
      initialCategory={category}
      initialQuery={query}
    />
  );
}