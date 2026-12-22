import { CatalogPageContent } from "@/modules/catalog/screen/catalog-page-content";

type CatalogSearchParams = {
  categoria?: string | string[];
  q?: string | string[];
};

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function CatalogoPage({
  searchParams,
}: {
  searchParams: Promise<CatalogSearchParams>;
}) {
  const params = await searchParams;
  const initialCategory = firstValue(params.categoria);
  const initialQuery = firstValue(params.q) ?? "";

  return (
    <CatalogPageContent
      key={`${initialCategory ?? "todos"}|${initialQuery}`}
      initialCategory={initialCategory}
      initialQuery={initialQuery}
    />
  );
}
