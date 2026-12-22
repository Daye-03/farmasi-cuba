"use client";

import {
  ArrowDownUp,
  Eye,
  EyeOff,
  Package,
  Plus,
  Search,
  Sparkles,
  Star,
  SlidersHorizontal,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminSummaryCard } from "@/components/common/admin-summary-card";
import { AdminStatusNotice } from "@/components/common/admin-notice";
import { HeaderAdmin } from "@/components/common/header-admin";
import { NavMovil } from "@/components/common/nav-movil";
import { AppSidebar } from "@/components/common/app-sidebar";
import { TableProduct } from "./components/table-product";
import { ProductFilterSelect } from "./components/product-filter-select";
import { ProductFormDialog } from "./components/product-form-dialogo";
import { DeleteProductDialog } from "./components/delete-product-dialogo";
import {
  createProduct,
  deleteProduct,
  getAdminProducts,
  updateProductFlag,
  updateProduct,
  type AdminProductWithImages,
  type AdminCategoryOption,
} from "./actions";

function getCategoryName(
  categoryId: string | null,
  categories: AdminCategoryOption[],
) {
  return (
    categories.find((category) => category.id === categoryId)?.name ??
    "Sin categoría"
  );
}

const formatPrice = (price: number) =>
  new Intl.NumberFormat("es-CU", {
    style: "currency",
    currency: "USD",
  }).format(price);

export function AdminProductsClient({
  initialProducts,
  initialCategories,
}: {
  initialProducts: AdminProductWithImages[];
  initialCategories: AdminCategoryOption[];
}) {
  const [adminProducts, setAdminProducts] = useState(
    initialProducts.map((p) => ({
      ...p,
      id: p.product_id,
    })),
  );
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Todas");
  const [statusFilter, setStatusFilter] = useState("Todos");
  const [areControlsOpen, setAreControlsOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingProduct, setDeletingProduct] =
    useState<AdminProductWithImages | null>(null);
  const [editingProduct, setEditingProduct] =
    useState<AdminProductWithImages | null>(null);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const visibleProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("es");
    return adminProducts.filter((product) => {
      const matchesSearch =
        !normalizedSearch ||
        `${product.name_prod} ${getCategoryName(
          product.category_id,
          initialCategories,
        )}`
          .toLocaleLowerCase("es")
          .includes(normalizedSearch);
      const matchesCategory =
        categoryFilter === "Todas" ||
        getCategoryName(product.category_id, initialCategories) ===
          categoryFilter;
      const matchesStatus =
        statusFilter === "Todos" ||
        (statusFilter === "Disponibles" && product.available) ||
        (statusFilter === "No disponibles" && !product.available);
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [adminProducts, categoryFilter, search, statusFilter, initialCategories]);

  const availableCount = adminProducts.filter(
    (product) => product.available,
  ).length;
  const featuredCount = adminProducts.filter(
    (product) => product.featured,
  ).length;

  function openCreateForm() {
    setEditingId(null);
    setEditingProduct(null);
    setFormError("");
    setIsFormOpen(true);
  }

  function openEditForm(product: AdminProductWithImages) {
    setEditingId(product.product_id);
    setEditingProduct(product);
    setFormError("");
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setFormError("");
  }

  async function handleCreate(formData: FormData) {
    setIsSubmitting(true);
    setFormError("");
    try {
      const result = await createProduct(formData);
      if (result.error) {
        setFormError(result.error);
        return;
      }
      setNotice("Producto añadido.");
      closeForm();
      await refreshProducts();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "No se pudo añadir el producto.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleUpdate(formData: FormData) {
    if (!editingId) return;
    setIsSubmitting(true);
    setFormError("");
    try {
      const result = await updateProduct(editingId, formData);
      if (result.error) {
        setFormError(result.error);
        return;
      }
      setNotice(
        "warning" in result && result.warning
          ? result.warning
          : "Producto actualizado.",
      );
      closeForm();
      await refreshProducts();
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "No se pudo actualizar el producto.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!deletingProduct) return;
    setIsSubmitting(true);
    setFormError("");
    try {
      const result = await deleteProduct(deletingProduct.product_id);
      if (result.error) {
        setFormError(result.error);
        setIsSubmitting(false);
        return;
      }
      setNotice(
        "warning" in result && result.warning
          ? result.warning
          : `"${deletingProduct.name_prod}" eliminado.`,
      );
      setDeletingProduct(null);
      await refreshProducts();
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "No se pudo eliminar el producto.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function refreshProducts() {
    const { products: refreshed, error } = await getAdminProducts();
    if (!error) {
      setAdminProducts(
        refreshed.map((p) => ({
          ...p,
          id: p.product_id,
        })),
      );
    } else {
      setFormError(`No se pudo actualizar la lista de productos: ${error}`);
    }
  }

  async function toggleProduct(
    productId: string,
    field: "available" | "featured",
  ) {
    const product = adminProducts.find((item) => item.product_id === productId);
    if (!product) return;
    const nextValue = !product[field];

    setAdminProducts((current) =>
      current.map((product) =>
        product.product_id === productId
          ? { ...product, [field]: nextValue }
          : product,
      ),
    );
    setNotice("");

    try {
      const result = await updateProductFlag(productId, field, nextValue);
      if (result.error) {
        setAdminProducts((current) =>
          current.map((item) =>
            item.product_id === productId
              ? { ...item, [field]: product[field] }
              : item,
          ),
        );
        setFormError(result.error);
        return;
      }

      setNotice(
        field === "available"
          ? "Disponibilidad actualizada."
          : "Producto destacado actualizado.",
      );
    } catch (error) {
      setAdminProducts((current) =>
        current.map((item) =>
          item.product_id === productId
            ? { ...item, [field]: product[field] }
            : item,
        ),
      );
      setFormError(
        error instanceof Error
          ? error.message
          : "No se pudo actualizar el producto.",
      );
    }
  }

  const activeCriteriaCount =
    Number(categoryFilter !== "Todas") +
    Number(statusFilter !== "Todos") +
    Number(search.trim().length > 0);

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
              <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#fce9ed] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#9b1433]">
                    <Sparkles size={13} aria-hidden="true" />
                    Catálogo
                  </div>
                  <h2 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
                    Gestión de productos
                  </h2>
                  <p className="mt-1 text-sm text-stone-500">
                    Administra el contenido que se muestra en tu tienda.
                  </p>
                </div>
                <Button
                  type="button"
                  onClick={openCreateForm}
                  disabled={isSubmitting}
                  className="h-11 rounded-xl bg-[#b80035] px-5 text-sm font-bold text-white shadow-sm hover:bg-[#9d002c]"
                >
                  <Plus size={18} aria-hidden="true" />
                  Añadir producto
                </Button>
              </div>

              {notice && (
                <AdminStatusNotice onDismiss={() => setNotice("")}>
                  {notice}
                </AdminStatusNotice>
              )}

              {formError && (
                <p
                  role="alert"
                  className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 mb-4"
                >
                  {formError}
                </p>
              )}

              <section
                aria-label="Resumen de productos"
                className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4"
              >
                <AdminSummaryCard
                  label="Productos en catálogo"
                  value={adminProducts.length}
                  detail="Registros en Supabase"
                  icon={<Package size={18} />}
                />
                <AdminSummaryCard
                  label="Disponibles"
                  value={availableCount}
                  detail="Visibles para compra"
                  icon={<Eye size={18} />}
                  accent="green"
                />
                <AdminSummaryCard
                  label="No disponibles"
                  value={adminProducts.length - availableCount}
                  detail="Ocultos del catálogo"
                  icon={<EyeOff size={18} />}
                  accent="amber"
                />
                <AdminSummaryCard
                  label="Destacados"
                  value={featuredCount}
                  detail="Marcados como favoritos"
                  icon={<Star size={18} />}
                  accent="purple"
                />
              </section>

              <section className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm xl:h-1/2">
                <div className="flex flex-col gap-3 border-b border-stone-100 p-4 sm:gap-4 sm:p-5 xl:flex-row xl:items-center xl:justify-between">
                  <div>
                    <h3 className="font-heading font-bold">
                      Todos los productos
                    </h3>
                    <p className="mt-1 text-xs text-stone-500">
                      {visibleProducts.length} de {adminProducts.length}{" "}
                      productos
                    </p>
                  </div>
                  <div
                    role="group"
                    aria-label="Buscar y filtrar productos"
                    className="grid gap-2 xl:min-w-[540px] xl:grid-cols-[minmax(190px,1fr)_170px_170px]"
                  >
                    <Button
                      type="button"
                      variant="outline"
                      aria-expanded={areControlsOpen}
                      aria-controls="product-controls"
                      onClick={() => setAreControlsOpen((open) => !open)}
                      className="h-10 rounded-xl px-3 text-sm font-semibold text-stone-700 hover:bg-stone-50 sm:hidden"
                    >
                      <SlidersHorizontal size={16} aria-hidden="true" />
                      Buscar y filtrar productos
                      {activeCriteriaCount > 0 && (
                        <span className="flex size-5 items-center justify-center rounded-full bg-[#b80035] text-[10px] font-bold text-white">
                          {activeCriteriaCount}
                        </span>
                      )}
                    </Button>
                    <div
                      id="product-controls"
                      className={`${
                        areControlsOpen ? "grid" : "hidden"
                      } gap-2 sm:grid sm:grid-cols-2 xl:contents`}
                    >
                      <label className="flex h-10 items-center gap-2 rounded-xl border border-stone-200 px-3 focus-within:border-[#b80035]">
                        <Search
                          size={16}
                          className="shrink-0 text-stone-400"
                          aria-hidden="true"
                        />
                        <span className="sr-only">Buscar producto</span>
                        <Input
                          type="search"
                          value={search}
                          onChange={(event) =>
                            setSearch(event.target.value)
                          }
                          placeholder="Buscar producto..."
                          className="h-9 w-full border-0 bg-transparent px-0 text-sm shadow-none outline-none focus-visible:border-0 focus-visible:ring-0"
                        />
                      </label>
                      <ProductFilterSelect
                        label="Categoría"
                        value={categoryFilter}
                        onChange={setCategoryFilter}
                        options={[
                          "Todas",
                          ...initialCategories.map(({ name }) => name),
                        ]}
                      />
                      <ProductFilterSelect
                        label="Disponibilidad"
                        value={statusFilter}
                        onChange={setStatusFilter}
                        options={["Todos", "Disponibles", "No disponibles"]}
                      />
                    </div>
                  </div>
                </div>

                {visibleProducts.length ? (
                  <TableProduct
                    products={visibleProducts}
                    getCategoryName={(categoryId) =>
                      getCategoryName(categoryId, initialCategories)
                    }
                    formatPrice={formatPrice}
                    onToggle={toggleProduct}
                    onEdit={openEditForm}
                    onDelete={setDeletingProduct}
                  />
                ) : (
                  <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-6 text-center">
                    <Search
                      size={28}
                      className="mb-3 text-stone-400"
                      aria-hidden="true"
                    />
                    <h4 className="font-semibold">No hay resultados</h4>
                    <p className="mt-1 text-sm text-stone-500">
                      Prueba otro término o cambia los filtros.
                    </p>
                  </div>
                )}

                <div className="flex items-center justify-between border-t border-stone-100 px-4 py-3 text-xs text-stone-500 sm:px-5">
                  <span>Datos de Supabase</span>
                  <span className="inline-flex items-center gap-1">
                    <ArrowDownUp size={13} aria-hidden="true" />
                    {visibleProducts.length} registros
                  </span>
                </div>
              </section>

              <p className="mt-4 text-center text-[11px] text-stone-400">
                FARMASI Cuba · Panel administrativo · Productos en Supabase
              </p>
            </div>
          </div>
        </div>

        {isFormOpen && (
          <ProductFormDialog
            open={isFormOpen}
            editingId={editingId}
            initialProduct={editingProduct}
            initialCategories={initialCategories}
            onClose={closeForm}
            onCreate={handleCreate}
            onUpdate={(formData) => handleUpdate(formData)}
            isSubmitting={isSubmitting}
            formError={formError}
          />
        )}

        <DeleteProductDialog
          product={deletingProduct}
          onCancel={() => setDeletingProduct(null)}
          onConfirm={handleDelete}
          isSubmitting={isSubmitting}
        />
      </div>
    </main>
  );
}
