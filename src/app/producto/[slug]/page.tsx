import { ProductoClient } from "./producto-client";

interface ProductoProps {
  params: Promise<{ slug: string }>;
}

export default async function Producto({ params }: ProductoProps) {
  const { slug } = await params;
  return <ProductoClient slug={slug} />;
}
