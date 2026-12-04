import { notFound } from "next/navigation";
import { getProductBySlug } from "@/data/products";
import { ProductDetailScreen } from "@/modules/products/screen/product-detail-screen";

interface ProductoProps {
  params: Promise<{ slug: string }>;
}

export default async function Producto({ params }: ProductoProps) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) notFound();

  return <ProductDetailScreen product={product} />;
}