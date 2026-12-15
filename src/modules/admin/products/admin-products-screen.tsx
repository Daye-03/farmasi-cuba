"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminSummaryCard } from "@/components/common/admin-summary-card";
import { AdminStatusNotice } from "@/components/common/admin-notice";
import {
  demoCategoryData,
  demoProductData,
  type AdminProduct,
} from "@/modules/admin/mock-data";
import { HeaderAdmin } from "@/components/common/header-admin";
import { NavMovil } from "@/components/common/nav-movil";
import { TableProduct } from "./components/table-product";
import { ProductFilterSelect } from "./components/product-filter-select";
import {
  ProductFormDialog,
  type ProductForm,
} from "./components/product-form-dialogo";
import { DeleteProductDialog } from "./components/delete-product-dialogo";
import { AppSidebar } from "@/components/common/app-sidebar";


function getCategoryName(categoryId: number | null) {
  return (
    demoCategoryData.find((category) => category.id === categoryId)?.name ??
    "Sin categoría"
  );
}

const emptyForm: ProductForm = {
  name_prod: "",
  description_prod: "",
  category_id: "",
  image: "",
  imageFile: null,
  available: true,
  featured: false,
  price: "",
  gallery: [],
};

const formatPrice = (price: number) =>
  new Intl.NumberFormat("es-CU", {
    style: "currency",
    currency: "USD",
  }).format(price);

export function AdminProductsScreen() {
  const [adminProducts, setAdminProducts] =
    useState<AdminProduct[]>(demoProductData);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Todas");
  const [statusFilter, setStatusFilter] = useState("Todos");
  const [areControlsOpen, setAreControlsOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deletingProduct, setDeletingProduct] =
    useState<AdminProduct | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const objectUrls = useRef(new Set<string>());

  useEffect(
    () => () => {
      objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
    },
    [],
  );

  const visibleProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("es");
    return adminProducts.filter((product) => {
      const matchesSearch =
        !normalizedSearch ||
        `${product.name_prod} ${getCategoryName(product.category_id)}`
          .toLocaleLowerCase("es")
          .includes(normalizedSearch);
      const matchesCategory =
        categoryFilter === "Todas" ||
        getCategoryName(product.category_id) === categoryFilter;
      const matchesStatus =
        statusFilter === "Todos" ||
        (statusFilter === "Disponibles" && product.available) ||
        (statusFilter === "No disponibles" && !product.available);
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [adminProducts, categoryFilter, search, statusFilter]);

  const availableCount = adminProducts.filter(
    (product) => product.available,
  ).length;
  const featuredCount = adminProducts.filter(
    (product) => product.featured,
  ).length;
  const activeFilterCount =
    Number(categoryFilter !== "Todas") + Number(statusFilter !== "Todos");
  const activeCriteriaCount =
    activeFilterCount + Number(search.trim().length > 0);

  function openCreateForm() {
    setEditingId(null);
    setForm(emptyForm);
    setFormError("");
    setIsFormOpen(true);
  }

  function openEditForm(product: AdminProduct) {
    setEditingId(product.id);
    setForm({
      name_prod: product.name_prod,
      description_prod: product.description_prod,
      category_id: product.category_id?.toString() ?? "",
      image: product.image,
      imageFile: product.imageFile ?? null,
      available: product.available,
      featured: product.featured,
      price: String(product.price),
      gallery: [...product.images]
        .sort((first, second) => first.display_order - second.display_order)
        .map((image) => ({ ...image })),
    });
    setFormError("");
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setFormError("");
  }

  function makePreviewUrl(file: File) {
    const url = URL.createObjectURL(file);
    objectUrls.current.add(url);
    return url;
  }

  function addGalleryFiles(files: FileList | null) {
    if (!files?.length) return;
    const addedImages = Array.from(files).map((file) => ({
      image_url: makePreviewUrl(file),
      display_order: 0,
      file,
    }));

    setForm((current) => ({
      ...current,
      gallery: [...current.gallery, ...addedImages].map((image, index) => ({
        ...image,
        display_order: index,
      })),
    }));
  }

  function removeGalleryImage(index: number) {
    setForm((current) => ({
      ...current,
      gallery: current.gallery
        .filter((_, itemIndex) => itemIndex !== index)
        .map((item, itemIndex) => ({
          ...item,
          display_order: itemIndex,
        })),
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedPrice = Number(form.price);
    const categoryId = Number(form.category_id);

    if (!form.name_prod.trim()) {
      setFormError("Escribe el nombre del producto.");
      return;
    }
    if (
      !Number.isInteger(categoryId) ||
      !demoCategoryData.some((category) => category.id === categoryId)
    ) {
      setFormError("Selecciona una categoría.");
      return;
    }
    if (!form.image) {
      setFormError("Selecciona una imagen principal para el producto.");
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setFormError("Introduce un precio válido mayor que cero.");
      return;
    }

    const images = form.gallery.map((image, index) => ({
      ...image,
      display_order: index,
    }));

    const record = {
      name_prod: form.name_prod.trim(),
      description_prod: form.description_prod.trim(),
      category_id: categoryId,
      image: form.image,
      imageFile: form.imageFile ?? undefined,
      available: form.available,
      featured: form.featured,
      price: parsedPrice,
      images,
    };

    if (editingId !== null) {
      setAdminProducts((current) =>
        current.map((product) =>
          product.id === editingId ? { ...product, ...record } : product,
        ),
      );
      setNotice("Producto actualizado en la demostración.");
    } else {
      const nextId =
        Math.max(0, ...adminProducts.map((product) => product.id)) + 1;
      setAdminProducts((current) => [
        { ...record, id: nextId, product_id: `demo-${crypto.randomUUID()}` },
        ...current,
      ]);
      setNotice("Producto añadido a la demostración.");
    }

    closeForm();
  }

  function toggleProduct(
    productId: number,
    field: "available" | "featured",
  ) {
    setAdminProducts((current) =>
      current.map((product) =>
        product.id === productId
          ? { ...product, [field]: !product[field] }
          : product,
      ),
    );
    setNotice(
      field === "available"
        ? "Disponibilidad actualizada en la demostración."
        : "Producto destacado actualizado en la demostración.",
    );
  }

  function confirmDelete() {
    if (!deletingProduct) return;

    setAdminProducts((current) =>
      current.filter((product) => product.id !== deletingProduct.id),
    );
    setNotice(`"${deletingProduct.name_prod}" se eliminó de la demostración.`);
    setDeletingProduct(null);
  }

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

              <section
                aria-label="Resumen de productos"
                className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4"
              >
                <AdminSummaryCard
                  label="Productos en catálogo"
                  value={adminProducts.length}
                  detail="Registros de demostración"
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
                          ...demoCategoryData.map(({ name }) => name),
                        ]}
                      />
                      <ProductFilterSelect
                        label="Disponibilidad"
                        value={statusFilter}
                        onChange={setStatusFilter}
                        options={[
                          "Todos",
                          "Disponibles",
                          "No disponibles",
                        ]}
                      />
                    </div>
                  </div>
                </div>

                {visibleProducts.length ? (
                  <TableProduct
                    products={visibleProducts}
                    getCategoryName={getCategoryName}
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
                  <span>Datos de demostración</span>
                  <span className="inline-flex items-center gap-1">
                    <ArrowDownUp size={13} aria-hidden="true" />
                    {visibleProducts.length} registros
                  </span>
                </div>
              </section>

              <p className="mt-4 text-center text-[11px] text-stone-400">
                FARMASI Cuba · Panel administrativo · Prototipo de interfaz
              </p>
            </div>
          </div>
        </div>
      </div>

      <ProductFormDialog
        open={isFormOpen}
        editingId={editingId}
        form={form}
        formError={formError}
        onClose={closeForm}
        onSubmit={handleSubmit}
        onFormChange={(updater) => setForm(updater)}
        onAddGalleryFiles={addGalleryFiles}
        onRemoveGalleryImage={removeGalleryImage}
        onMakePreviewUrl={makePreviewUrl}
      />

      <DeleteProductDialog
        product={deletingProduct}
        onCancel={() => setDeletingProduct(null)}
        onConfirm={confirmDelete}
      />
    </main>
  );
}

/* ---------- Subcomponentes que se quedan en el padre ---------- */
