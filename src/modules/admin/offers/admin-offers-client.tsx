"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Plus, Search, Tags } from "lucide-react";
import { isImageFileTooLarge, MAX_IMAGE_SIZE_LABEL } from "@/lib/image-upload";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { AdminStatusNotice } from "@/components/common/admin-notice";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { HeaderAdmin } from "@/components/common/header-admin";
import { NavMovil } from "@/components/common/nav-movil";
import {
  OfferFormDialog,
  type OfferForm,
} from "./components/offer-form-dialog";
import {
  DiscountBadge,
  DiscountChoices,
  discountedPrice,
  OfferCard,
  OfferSummaryCard,
  ProductImage,
} from "./components/offer-display";
import { AppSidebar } from "@/components/common/app-sidebar";
import {
  createAdminOffer,
  getAdminOffersScreenData,
  setProductOfferDiscount,
  toggleAdminOffer,
  updateAdminOffer,
  type AdminOffer,
  type AdminOfferCategory,
  type AdminOfferProduct,
} from "./actions";

type ProductFilter = "Todas" | "Con descuento" | "Sin descuento";

const emptyOfferForm: OfferForm = {
  name: "",
  type: "combo",
  discount: "25",
  productIds: [],
  image: "",
  imageFile: null,
};

const formatPrice = (price: number) =>
  new Intl.NumberFormat("es-CU", {
    style: "currency",
    currency: "USD",
  }).format(price);

export function AdminOffersClient({
  initialOffers,
  initialProducts,
  initialCategories,
}: {
  initialOffers: AdminOffer[];
  initialProducts: AdminOfferProduct[];
  initialCategories: AdminOfferCategory[];
}) {
  const [offers, setOffers] = useState<AdminOffer[]>(initialOffers);
  const [products, setProducts] =
    useState<AdminOfferProduct[]>(initialProducts);
  const [categories, setCategories] =
    useState<AdminOfferCategory[]>(initialCategories);
  const [productSearch, setProductSearch] = useState("");
  const [productFilter, setProductFilter] = useState<ProductFilter>("Todas");
  const [editingOfferId, setEditingOfferId] = useState<string | null>(null);
  const [isOfferFormOpen, setIsOfferFormOpen] = useState(false);
  const [offerForm, setOfferForm] = useState<OfferForm>(emptyOfferForm);
  const [offerFormError, setOfferFormError] = useState("");
  const [notice, setNotice] = useState("");
  const objectUrls = useRef(new Set<string>());

  useEffect(
    () => () => {
      objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
    },
    [],
  );

  function makePreviewUrl(file: File) {
    const url = URL.createObjectURL(file);
    objectUrls.current.add(url);
    return url;
  }

  const getCategoryName = useCallback(
    (categoryId: string | null) =>
      categories.find((category) => category.id === categoryId)?.name ??
      "Sin categoría",
    [categories],
  );

  const productDiscounts = useMemo(() => {
    const discounts: Record<string, number> = {};
    offers
      .filter((offer) => offer.type === "individual" && offer.active)
      .forEach((offer) => {
        offer.productIds.forEach((productId) => {
          if (offer.discount > (discounts[productId] ?? 0)) {
            discounts[productId] = offer.discount;
          }
        });
      });
    return discounts;
  }, [offers]);

  const highlightedOffers = useMemo(
    () => offers.filter((offer) => offer.type === "combo"),
    [offers],
  );

  const visibleProducts = useMemo(() => {
    const searchTerm = productSearch.trim().toLocaleLowerCase("es");
    return products.filter((product) => {
      const matchesSearch =
        !searchTerm ||
        `${product.name_prod} ${getCategoryName(product.category_id)}`
          .toLocaleLowerCase("es")
          .includes(searchTerm);
      const discount = productDiscounts[product.product_id] ?? 0;
      const matchesFilter =
        productFilter === "Todas" ||
        (productFilter === "Con descuento" && discount > 0) ||
        (productFilter === "Sin descuento" && discount === 0);
      return matchesSearch && matchesFilter;
    });
  }, [getCategoryName, productDiscounts, productFilter, productSearch, products]);

  const activeOfferCount = offers.filter((offer) => offer.active).length;
  const comboCount = highlightedOffers.length;
  const activeComboCount = highlightedOffers.filter(
    (offer) => offer.active,
  ).length;
  const discountedProductCount = Object.keys(productDiscounts).length;

  async function refreshOffers() {
    const result = await getAdminOffersScreenData();
    if (result.error) {
      setNotice(`No se pudo actualizar la lista de ofertas: ${result.error}`);
      return false;
    }
    setOffers(result.offers);
    setProducts(result.products);
    setCategories(result.categories);
    return true;
  }

  async function applyDiscount(productId: string, discount: number) {
    const result = await setProductOfferDiscount(productId, discount);
    if ("error" in result) {
      setNotice(result.error);
      return;
    }
    const refreshed = await refreshOffers();
    if (refreshed) {
      setNotice(
        discount > 0
          ? "Descuento guardado en Supabase."
          : "Descuento quitado en Supabase.",
      );
    }
  }

  function openCreateOffer() {
    setEditingOfferId(null);
    setOfferForm(emptyOfferForm);
    setOfferFormError("");
    setIsOfferFormOpen(true);
  }

  function openEditOffer(offer: AdminOffer) {
    setEditingOfferId(offer.id);
    setOfferFormError("");
    setOfferForm({
      name: offer.name,
      type: offer.type,
      discount: String(offer.discount),
      productIds: [...offer.productIds],
      image: offer.image,
      imageFile: null,
    });
    setIsOfferFormOpen(true);
  }

  function closeOfferForm() {
    setIsOfferFormOpen(false);
    setEditingOfferId(null);
    setOfferForm(emptyOfferForm);
    setOfferFormError("");
  }

  async function saveOffer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      (offerForm.type === "combo" && offerForm.productIds.length < 2) ||
      (offerForm.type === "individual" && offerForm.productIds.length !== 1)
    ) {
      setOfferFormError(
        offerForm.type === "combo"
          ? "Selecciona al menos dos productos para el combo."
          : "Selecciona un solo producto para el descuento individual.",
      );
      return;
    }

    const input = {
      name: offerForm.name.trim(),
      type: offerForm.type,
      discount: Number(offerForm.discount),
      productIds: offerForm.productIds,
    };

    if (!input.name) {
      setOfferFormError("El nombre de la oferta es obligatorio.");
      return;
    }
    if (offerForm.imageFile && isImageFileTooLarge(offerForm.imageFile)) {
      setOfferFormError(
        `La imagen no puede superar ${MAX_IMAGE_SIZE_LABEL}.`,
      );
      return;
    }

    const result = editingOfferId
      ? await updateAdminOffer(editingOfferId, input, offerForm.imageFile)
      : await createAdminOffer(input, offerForm.imageFile);

    if ("error" in result) {
      setOfferFormError(result.error);
      return;
    }

    closeOfferForm();
    const refreshed = await refreshOffers();
    if (refreshed) {
      setNotice(
        editingOfferId
          ? "Oferta actualizada en Supabase."
          : "Oferta creada en Supabase.",
      );
    }
  }

  async function toggleOffer(offerId: string) {
    const offer = offers.find((item) => item.id === offerId);
    if (!offer) return;

    const result = await toggleAdminOffer(offerId, !offer.active);
    if ("error" in result) {
      setNotice(result.error);
      return;
    }

    const refreshed = await refreshOffers();
    if (refreshed) {
      setNotice("Estado de la oferta actualizado en Supabase.");
    }
  }

  return (
    <main className="h-dvh overflow-hidden bg-[#f7f6f3] text-stone-900">
      <div className="flex h-full overflow-hidden">
        <AppSidebar />

        <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <HeaderAdmin
            icon={<Tags size={18} aria-hidden="true" />}
            title="Ofertas"
          />

          <NavMovil />

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-7 sm:py-8">
              <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#a0002e]">
                    Promociones del catálogo
                  </p>
                  <h2 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
                    Ofertas y promociones
                  </h2>
                  <p className="mt-1 max-w-2xl text-sm text-stone-500">
                    Administra combos y descuentos que se muestran en la tienda.
                  </p>
                </div>
                <Button
                  type="button"
                  onClick={openCreateOffer}
                  className="h-11 rounded-xl bg-[#b80035] px-5 text-sm font-bold text-white shadow-sm hover:bg-[#9d002c]"
                >
                  <Plus size={18} aria-hidden="true" />
                  Crear oferta
                </Button>
              </div>

              {notice && (
                <AdminStatusNotice onDismiss={() => setNotice("")}>
                  {notice}
                </AdminStatusNotice>
              )}

              <section
                aria-label="Resumen de promociones"
                className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-3"
              >
                <OfferSummaryCard
                  label="Ofertas activas"
                  value={activeOfferCount}
                  detail="Combos y productos con descuento"
                  accent="rose"
                />
                <OfferSummaryCard
                  label="Combos especiales"
                  value={comboCount}
                  detail={`Hasta -${Math.max(...offers.map((offer) => offer.discount), 0)}% de descuento`}
                  accent="amber"
                />
                <OfferSummaryCard
                  label="Productos con descuento"
                  value={discountedProductCount}
                  detail="Descuentos individuales activos"
                  accent="purple"
                />
              </section>

              <section
                aria-labelledby="featured-offers-heading"
                className="mb-6 rounded-2xl border border-stone-200 bg-[#fff3cb] p-4 sm:p-6"
              >
                <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3
                      id="featured-offers-heading"
                      className="font-heading text-lg font-bold"
                    >
                      Combos destacados
                    </h3>
                    <p className="mt-1 text-sm text-stone-600">
                      Ofertas agrupadas para destacar en el catálogo.
                    </p>
                  </div>
                  <Badge className="h-auto w-fit rounded-full bg-[#ffda00] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-stone-900 hover:bg-[#ffda00]">
                    {activeComboCount} activas
                  </Badge>
                </div>

                {highlightedOffers.length > 0 ? (
                  <div className="grid items-start gap-3 xl:grid-cols-2">
                    {highlightedOffers.map((offer) => (
                      <OfferCard
                        key={offer.id}
                        offer={offer}
                        products={products}
                        onEdit={() => openEditOffer(offer)}
                        onToggle={() => toggleOffer(offer.id)}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="rounded-xl bg-white/60 px-4 py-6 text-center text-sm text-stone-500">
                    Aún no hay combos configurados. Crea uno con el botón
                    &quot;Crear oferta&quot;.
                  </p>
                )}
              </section>

              <section
                aria-labelledby="individual-discounts-heading"
                className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm"
              >
                <div className="border-b border-stone-100 p-4 sm:p-5">
                  <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                    <div>
                      <h3
                        id="individual-discounts-heading"
                        className="font-heading font-bold"
                      >
                        Descuentos por producto
                      </h3>
                      <p className="mt-1 text-xs text-stone-500">
                        Aplica o quita descuentos directamente en cada producto.
                      </p>
                    </div>
                    <label className="flex h-10 items-center gap-2 rounded-xl border border-stone-200 px-3 focus-within:border-[#b80035] xl:w-72">
                      <Search
                        size={16}
                        className="shrink-0 text-stone-400"
                        aria-hidden="true"
                      />
                      <span className="sr-only">Buscar producto</span>
                      <Input
                        type="search"
                        value={productSearch}
                        onChange={(event) =>
                          setProductSearch(event.target.value)
                        }
                        placeholder="Buscar producto..."
                        className="h-9 w-full border-0 bg-transparent px-0 text-sm shadow-none outline-none focus-visible:border-0 focus-visible:ring-0"
                      />
                    </label>
                  </div>
                  <div
                    className="mt-4 flex gap-2 overflow-x-auto"
                    role="group"
                    aria-label="Filtrar productos por promoción"
                  >
                    {(["Todas", "Con descuento", "Sin descuento"] as const).map(
                      (filter) => (
                        <Button
                          key={filter}
                          type="button"
                          variant={
                            productFilter === filter ? "default" : "outline"
                          }
                          size="sm"
                          aria-pressed={productFilter === filter}
                          onClick={() => setProductFilter(filter)}
                          className={`h-8 shrink-0 rounded-full px-3 text-xs font-semibold ${
                            productFilter === filter
                              ? "bg-[#b80035] hover:bg-[#9d002c]"
                              : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                          }`}
                        >
                          {filter}
                        </Button>
                      ),
                    )}
                  </div>
                </div>

                {visibleProducts.length ? (
                  <>
                    <div className="hidden overflow-x-auto xl:block">
                      <Table className="min-w-[980px] text-left">
                        <TableHeader className="bg-stone-50 text-[10px] font-bold uppercase tracking-wider text-stone-500">
                          <tr>
                            <TableHead className="px-5 py-3">
                              Producto
                            </TableHead>
                            <TableHead className="px-4 py-3">
                              Precio base
                            </TableHead>
                            <TableHead className="px-4 py-3">
                              Descuento
                            </TableHead>
                            <TableHead className="px-4 py-3">
                              Precio final
                            </TableHead>
                            <TableHead className="px-5 py-3 text-right">
                              Estado
                            </TableHead>
                          </tr>
                        </TableHeader>
                        <TableBody className="divide-y divide-stone-100">
                          {visibleProducts.map((product) => (
                            <TableRow key={product.product_id}>
                              <TableCell className="px-5 py-3">
                                <div className="flex items-center gap-3">
                                  <ProductImage product={product} />
                                  <div className="min-w-0">
                                    <p className="max-w-64 truncate text-sm font-semibold">
                                      {product.name_prod}
                                    </p>
                                    <p className="mt-0.5 text-xs text-stone-500">
                                      {getCategoryName(product.category_id)}
                                    </p>
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell className="px-4 py-3 font-mono text-sm text-stone-600">
                                {formatPrice(product.price)}
                              </TableCell>
                              <TableCell className="px-4 py-3">
                                <DiscountChoices
                                  value={
                                    productDiscounts[product.product_id] ?? 0
                                  }
                                  onChange={(discount) =>
                                    applyDiscount(product.product_id, discount)
                                  }
                                />
                              </TableCell>
                              <TableCell className="px-4 py-3 font-mono text-sm font-semibold text-[#b80035]">
                                {formatPrice(
                                  discountedPrice(
                                    product.price,
                                    productDiscounts[product.product_id] ?? 0,
                                  ),
                                )}
                              </TableCell>
                              <TableCell className="px-5 py-3 text-right">
                                <DiscountBadge
                                  discount={
                                    productDiscounts[product.product_id] ?? 0
                                  }
                                />
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>

                    <div className="divide-y divide-stone-100 xl:hidden">
                      {visibleProducts.map((product) => (
                        <article
                          key={product.product_id}
                          className="p-4 sm:p-5"
                        >
                          <div className="flex items-center gap-3">
                            <ProductImage product={product} large />
                            <div className="min-w-0 flex-1">
                              <h4 className="truncate text-sm font-semibold">
                                {product.name_prod}
                              </h4>
                              <p className="mt-1 text-xs text-stone-500">
                                {getCategoryName(product.category_id)}
                              </p>
                            </div>
                            <DiscountBadge
                              discount={
                                productDiscounts[product.product_id] ?? 0
                              }
                            />
                          </div>
                          <div className="mt-3 flex items-baseline justify-between gap-3">
                            <span className="text-xs text-stone-500">
                              Antes: {formatPrice(product.price)}
                            </span>
                            <span className="font-mono text-sm font-bold text-[#b80035]">
                              {formatPrice(
                                discountedPrice(
                                  product.price,
                                  productDiscounts[product.product_id] ?? 0,
                                ),
                              )}
                            </span>
                          </div>
                          <DiscountChoices
                            value={productDiscounts[product.product_id] ?? 0}
                            onChange={(discount) =>
                              applyDiscount(product.product_id, discount)
                            }
                            mobile
                          />
                        </article>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="px-5 py-10 text-center text-sm text-stone-500">
                    No hay productos que coincidan con la búsqueda y el filtro.
                  </p>
                )}
              </section>

              <p className="mt-5 text-center text-[11px] text-stone-400">
                FARMASI Cuba · Panel administrativo · Ofertas en Supabase
              </p>
            </div>
          </div>
        </div>
      </div>

      <OfferFormDialog
        open={isOfferFormOpen}
        editingOfferId={editingOfferId}
        form={offerForm}
        formError={offerFormError}
        products={products}
        onClose={closeOfferForm}
        onFormChange={setOfferForm}
        onFormError={setOfferFormError}
        onMakePreviewUrl={makePreviewUrl}
        onSubmit={saveOffer}
      />
    </main>
  );
}
