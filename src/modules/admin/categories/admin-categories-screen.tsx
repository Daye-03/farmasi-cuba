"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  Package,
  Plus,
  Search,
  Tags,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminSummaryCard } from "@/components/common/admin-summary-card";
import {
  AdminDemoNotice,
  AdminStatusNotice,
} from "@/components/common/admin-notice";
import {
  demoCategoryData,
  demoProductData,
  type AdminCategory,
} from "@/modules/admin/mock-data";

import { HeaderAdmin } from "@/components/common/header-admin";
import { NavMovil } from "@/components/common/nav-movil";
import {
  CategoryFormDialog,
  type CategoryForm,
} from "./components/category-form-dialog";
import { CategoryList } from "./components/category-list";
import { DeleteCategoryDialog } from "./components/delete-category-dialog";
import { AppSidebar } from "@/components/common/app-sidebar";

const emptyForm: CategoryForm = { name: "", image: "", imageFile: null };

export function AdminCategoriesScreen() {
  const [adminCategories, setAdminCategories] =
    useState<AdminCategory[]>(demoCategoryData);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<CategoryForm>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deletingCategory, setDeletingCategory] =
    useState<AdminCategory | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const objectUrls = useRef(new Set<string>());

  useEffect(
    () => () => {
      objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
    },
    [],
  );

  const visibleCategories = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("es");
    return adminCategories.filter((category) =>
      category.name.toLocaleLowerCase("es").includes(query),
    );
  }, [adminCategories, search]);

  function getProductCount(categoryId: number) {
    return demoProductData.filter(
      (product) => product.category_id === categoryId,
    ).length;
  }

  const deletingProductCount = deletingCategory
    ? getProductCount(deletingCategory.id)
    : 0;

  function makePreviewUrl(file: File) {
    const url = URL.createObjectURL(file);
    objectUrls.current.add(url);
    return url;
  }

  function openCreateForm() {
    setEditingId(null);
    setForm(emptyForm);
    setFormError("");
    setIsFormOpen(true);
  }

  function openEditForm(category: AdminCategory) {
    setEditingId(category.id);
    setForm({
      name: category.name,
      image: category.image,
      imageFile: category.imageFile ?? null,
    });
    setFormError("");
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setFormError("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = form.name.trim();

    if (!name) {
      setFormError("Escribe el nombre de la categoría.");
      return;
    }
    if (!form.image) {
      setFormError("Selecciona una imagen para la categoría.");
      return;
    }
    if (
      adminCategories.some(
        (category) =>
          category.name.toLocaleLowerCase("es") === name.toLocaleLowerCase("es") &&
          category.id !== editingId,
      )
    ) {
      setFormError("Ya existe una categoría con ese nombre.");
      return;
    }

    const record = {
      name,
      image: form.image,
      imageFile: form.imageFile ?? undefined,
    };

    if (editingId !== null) {
      setAdminCategories((current) =>
        current.map((category) =>
          category.id === editingId ? { ...category, ...record } : category,
        ),
      );
      setNotice("Categoría actualizada en la demostración.");
    } else {
      const id =
        Math.max(0, ...adminCategories.map((category) => category.id)) + 1;
      setAdminCategories((current) => [...current, { ...record, id }]);
      setNotice("Categoría añadida a la demostración.");
    }

    closeForm();
  }

  function confirmDelete() {
    if (!deletingCategory) return;
    if (getProductCount(deletingCategory.id) > 0) {
      setNotice("Reasigna sus productos antes de eliminar esta categoría.");
      setDeletingCategory(null);
      return;
    }

    setAdminCategories((current) =>
      current.filter((category) => category.id !== deletingCategory.id),
    );
    setNotice(`"${deletingCategory.name}" se eliminó de la demostración.`);
    setDeletingCategory(null);
  }

  return (
    <main className="h-dvh overflow-hidden bg-[#f7f6f3] text-stone-900">
      <div className="flex h-full overflow-hidden">
        <AppSidebar />

        <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <HeaderAdmin icon={<Tags size={18} aria-hidden="true" />} title="Categorías" />

          <NavMovil />

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-7 sm:py-8">
              <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#a0002e]">
                    Organización del catálogo
                  </p>
                  <h2 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
                    Gestión de categorías
                  </h2>
                  <p className="mt-1 max-w-2xl text-sm text-stone-500">
                    Organiza las líneas de productos que aparecen en la tienda.
                  </p>
                </div>
                <Button
                  type="button"
                  onClick={openCreateForm}
                  className="h-11 rounded-xl bg-[#b80035] px-5 text-sm font-bold text-white shadow-sm hover:bg-[#9d002c]"
                >
                  <Plus size={18} aria-hidden="true" />
                  Nueva categoría
                </Button>
              </div>

              <AdminDemoNotice>
                <strong>Vista de demostración:</strong> el modelo propuesto usa
                una tabla de categorías relacionada con{" "}
                <code className="rounded bg-amber-100 px-1">
                  products.category_id
                </code>
                . La relación aún no está conectada a Supabase.
              </AdminDemoNotice>

              {notice && (
                <AdminStatusNotice onDismiss={() => setNotice("")}>
                  {notice}
                </AdminStatusNotice>
              )}

              <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <AdminSummaryCard
                  label="Categorías"
                  value={String(adminCategories.length)}
                  detail="Líneas en la demostración"
                  icon={<Tags size={18} />}
                />
                <AdminSummaryCard
                  label="Productos asignados"
                  value={String(
                    adminCategories.reduce(
                      (total, category) =>
                        total + getProductCount(category.id),
                      0,
                    ),
                  )}
                  detail="Asignaciones en el catálogo base"
                  icon={<Package size={18} />}
                  accent="purple"
                />
                <div className="col-span-2 flex items-center rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:col-span-1 sm:p-5">
                  <label className="flex w-full items-center gap-2 rounded-xl border border-stone-200 px-3 py-2.5 focus-within:border-[#b80035]">
                    <Search
                      size={17}
                      className="shrink-0 text-stone-400"
                      aria-hidden="true"
                    />
                    <span className="sr-only">Buscar categoría</span>
                    <Input
                      type="search"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Buscar categoría..."
                      className="h-9 w-full border-0 bg-transparent px-0 text-sm shadow-none outline-none focus-visible:border-0 focus-visible:ring-0"
                    />
                  </label>
                </div>
              </div>

              <CategoryList
                categories={visibleCategories}
                getProductCount={getProductCount}
                onEdit={openEditForm}
                onDelete={setDeletingCategory}
              />

              <p className="mt-6 text-center text-[11px] text-stone-400">
                FARMASI Cuba · Panel administrativo · Prototipo de interfaz
              </p>
            </div>
          </div>
        </div>
      </div>

      <CategoryFormDialog
        open={isFormOpen}
        editingId={editingId}
        form={form}
        formError={formError}
        onClose={closeForm}
        onSubmit={handleSubmit}
        onFormChange={setForm}
        onMakePreviewUrl={makePreviewUrl}
      />

      <DeleteCategoryDialog
        category={deletingCategory}
        assignedProductCount={deletingProductCount}
        onCancel={() => setDeletingCategory(null)}
        onConfirm={confirmDelete}
      />
    </main>
  );
}
