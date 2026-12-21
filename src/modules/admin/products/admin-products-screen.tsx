import { Package } from "lucide-react";
import { AdminSummaryCard } from "@/components/common/admin-summary-card";
import { HeaderAdmin } from "@/components/common/header-admin";
import { NavMovil } from "@/components/common/nav-movil";
import { AppSidebar } from "@/components/common/app-sidebar";
import {
  getAdminCategories,
  getAdminProducts,
  type AdminProductWithImages,
  type AdminCategoryOption,
} from "./actions";
import { AdminProductsClient } from "./admin-products-client";

export default async function AdminProductsScreen() {
  const [productsData, categoriesData] = await Promise.all([
    getAdminProducts(),
    getAdminCategories(),
  ]);

  if (productsData.error) {
    return (
      <main className="h-dvh overflow-hidden bg-[#f7f6f3] text-stone-900">
        <div className="flex h-full overflow-hidden">
          <AppSidebar />
          <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
            <HeaderAdmin
              icon={<Package size={18} aria-hidden="true" />}
              title="Productos"
            />
            <NavMovil />
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-7 sm:py-8">
                <p className="text-destructive">
                  Error al cargar productos: {productsData.error}
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <AdminProductsClient
      initialProducts={productsData.products}
      initialCategories={categoriesData.categories}
    />
  );
}
