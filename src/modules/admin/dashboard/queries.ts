import { createClient } from "@/lib/supabase/server";

export interface DashboardRecentProduct {
  product_id: string;
  name: string;
  category: string;
  image: string;
  price: number;
}

export interface AdminDashboardData {
  productCount: number;
  categoryCount: number;
  activeOfferCount: number;
  activeComboCount: number;
  discountedProductCount: number;
  recentProducts: DashboardRecentProduct[];
  error: string | null;
}

export async function getAdminDashboardData(): Promise<AdminDashboardData> {
  const supabase = await createClient();

  const [
    productsCountResult,
    categoriesResult,
    offersResult,
    recentProductsResult,
  ] = await Promise.all([
    supabase
      .from("products")
      .select("product_id", { count: "exact", head: true }),
    supabase.from("categories").select("id, name, active"),
    supabase
      .from("offers")
      .select("id, type, active, offer_products(product_id)"),
    supabase
      .from("products")
      .select("product_id, name_prod, category, category_id, image, price")
      .order("created_at", { ascending: false })
      .order("display_order", { ascending: true })
      .limit(5),
  ]);

  const error =
    productsCountResult.error?.message ??
    categoriesResult.error?.message ??
    offersResult.error?.message ??
    recentProductsResult.error?.message ??
    null;

  if (error) {
    return {
      productCount: 0,
      categoryCount: 0,
      activeOfferCount: 0,
      activeComboCount: 0,
      discountedProductCount: 0,
      recentProducts: [],
      error,
    };
  }

  const categories = categoriesResult.data ?? [];
  const categoryNames = new Map(
    categories.map((category) => [category.id, category.name]),
  );

  const offers = offersResult.data ?? [];
  const activeOffers = offers.filter((offer) => offer.active);

  const discountedProductIds = new Set<string>();
  activeOffers
    .filter((offer) => offer.type === "product")
    .forEach((offer) => {
      (offer.offer_products ?? []).forEach((item) => {
        discountedProductIds.add(item.product_id);
      });
    });

  const recentProducts: DashboardRecentProduct[] = (
    recentProductsResult.data ?? []
  ).map((product) => {
    const price =
      typeof product.price === "number"
        ? product.price
        : Number.parseFloat(String(product.price ?? "0")) || 0;
    const categoryName =
      (product.category_id ? categoryNames.get(product.category_id) : null) ||
      product.category ||
      "Sin categoría";

    return {
      product_id: product.product_id ?? "",
      name: product.name_prod ?? "Sin nombre",
      category: categoryName,
      image: product.image ?? "/images/banner.jpg",
      price,
    };
  });

  return {
    productCount: productsCountResult.count ?? 0,
    categoryCount: categories.filter((category) => category.active).length,
    activeOfferCount: activeOffers.length,
    activeComboCount: activeOffers.filter((offer) => offer.type === "bundle")
      .length,
    discountedProductCount: discountedProductIds.size,
    recentProducts,
    error: null,
  };
}
