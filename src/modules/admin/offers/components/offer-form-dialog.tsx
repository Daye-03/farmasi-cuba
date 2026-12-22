
"use client";

import type { Dispatch, FormEvent, SetStateAction } from "react";
import { Check, Upload, X } from "lucide-react";
import { AppImage as Image } from "@/components/app-image";
import {
  isImageFileTooLarge,
  MAX_IMAGE_SIZE_LABEL,
} from "@/lib/image-upload";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";

import type {
  AdminOfferProduct,
  AdminOfferType,
} from "../actions";

export type OfferForm = {
  name: string;
  type: AdminOfferType;
  discount: string;
  productIds: string[];
  image: string;
  imageFile: File | null;
};

interface OfferFormDialogProps {
  open: boolean;
  editingOfferId: string | null;
  form: OfferForm;
  formError: string;
  products: AdminOfferProduct[];
  onClose: () => void;
  onFormChange: Dispatch<SetStateAction<OfferForm>>;
  onFormError: (message: string) => void;
  onMakePreviewUrl: (file: File) => string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

const formatPrice = (price: number) =>
  new Intl.NumberFormat("es-CU", {
    style: "currency",
    currency: "USD",
  }).format(price);

export function OfferFormDialog({
  open,
  editingOfferId,
  form,
  formError,
  products,
  onClose,
  onFormChange,
  onFormError,
  onMakePreviewUrl,
  onSubmit,
}: OfferFormDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="top-auto bottom-0 max-h-[94dvh] w-full max-w-lg translate-y-0 overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:top-1/2 sm:bottom-auto sm:max-w-lg sm:-translate-y-1/2 sm:rounded-3xl sm:p-7"
      >
        {/* Encabezado */}
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#b80035]">
              Promociones
            </p>

            <DialogTitle
              id="offer-form-title"
              className="mt-1 font-heading text-lg font-bold"
            >
              {editingOfferId
                ? "Editar oferta"
                : "Crear oferta o combo"}
            </DialogTitle>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Cerrar formulario"
            className="size-9 rounded-full bg-stone-100 text-stone-600 hover:bg-stone-200"
          >
            <X size={18} aria-hidden="true" />
          </Button>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">

          {/* Nombre de la oferta */}
          <Field>
            <FieldLabel htmlFor="offer-name">
              Nombre de la oferta o combo
            </FieldLabel>

            <Input
              id="offer-name"
              type="text"
              name="offerName"
              required
              autoFocus
              value={form.name}
              onChange={(event) =>
                onFormChange((current) => ({
                  ...current,
                  name: event.target.value,
                }))
              }
              placeholder="Ej. Combo Piel Radiante"
              className="h-11 w-full rounded-xl border-stone-200 bg-white px-3 text-sm placeholder:text-stone-400"
            />
          </Field>

          {/* Imagen de la oferta */}
          <Field>
            <FieldLabel htmlFor="offer-image">
              {form.type === "combo"
                ? "Imagen del combo"
                : "Imagen de la oferta"}
              <span className="ml-1 text-xs font-normal text-stone-400">
                (opcional)
              </span>
            </FieldLabel>

            <div className="flex items-center gap-4">
              <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl border border-stone-200 bg-stone-100">
                {form.image ? (
                  <Image
                    src={form.image}
                    alt="Vista previa de la oferta"
                    fill
                    unoptimized
                    sizes="80px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center text-stone-400">
                    <Upload size={18} aria-hidden="true" />
                    <span className="mt-1 text-[10px]">Sin imagen</span>
                  </div>
                )}
              </div>

              <label
                htmlFor="offer-image"
                className="flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-stone-300 px-3 text-center text-xs font-semibold text-stone-600 transition-colors hover:border-[#b80035] hover:bg-[#fff6f3]"
              >
                <Upload size={16} aria-hidden="true" />
                {form.image ? "Cambiar imagen" : "Seleccionar archivo"}

                <input
                  id="offer-image"
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (!file) return;
                    if (!file.type.startsWith("image/")) {
                      onFormError("Selecciona un archivo de imagen válido.");
                      event.currentTarget.value = "";
                      return;
                    }
                    if (isImageFileTooLarge(file)) {
                      onFormError(
                        `La imagen no puede superar ${MAX_IMAGE_SIZE_LABEL}.`,
                      );
                      event.currentTarget.value = "";
                      return;
                    }

                    onFormError("");
                    onFormChange((current) => ({
                      ...current,
                      image: onMakePreviewUrl(file),
                      imageFile: file,
                    }));
                    event.currentTarget.value = "";
                  }}
                />
              </label>
            </div>

            <FieldDescription>
              Si no seleccionas una, se usará la imagen del primer producto.
              Máximo {MAX_IMAGE_SIZE_LABEL}.
            </FieldDescription>
          </Field>

          {/* Tipo y descuento */}
          <FieldGroup className="grid gap-4 sm:grid-cols-2">

            <Field>
              <FieldLabel htmlFor="offer-type">
                Tipo de oferta
              </FieldLabel>

              <Select
                value={form.type}
                onValueChange={(value) => {
                  if (
                    value === "combo" ||
                    value === "individual"
                  ) {
                    onFormChange((current) => ({
                      ...current,
                      type: value,
                      productIds:
                        value === "individual"
                          ? current.productIds.slice(0, 1)
                          : current.productIds,
                    }));
                  }
                }}
              >
                <SelectTrigger
                  id="offer-type"
                  className="h-11 w-full"
                >
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="combo">
                    Combo de productos
                  </SelectItem>

                  <SelectItem value="individual">
                    Descuento individual
                  </SelectItem>
                </SelectContent>
              </Select>
            </Field>

            <Field>
              <FieldLabel htmlFor="offer-discount">
                Descuento
              </FieldLabel>

              <Select
                value={form.discount}
                onValueChange={(value) => {
                  if (value !== null) {
                    onFormChange((current) => ({
                      ...current,
                      discount: value,
                    }));
                  }
                }}
              >
                <SelectTrigger
                  id="offer-discount"
                  className="h-11 w-full"
                >
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  {[10, 15, 20, 25].map((discount) => (
                    <SelectItem
                      key={discount}
                      value={String(discount)}
                    >
                      -{discount}%
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

          </FieldGroup>

          {/* Productos incluidos */}
          <FieldSet>
            <FieldLegend>
              Productos incluidos
            </FieldLegend>

            <FieldDescription>
              {form.type === "combo"
                ? "Elige al menos dos productos para el combo."
                : "Elige un producto para el descuento individual."}
            </FieldDescription>

            <FieldGroup className="mt-2 max-h-48 gap-1 overflow-y-auto rounded-xl border border-stone-200 p-2">

              {products.length === 0 ? (
                <p className="px-2 py-4 text-center text-xs text-stone-500">
                  No hay productos disponibles para asociar.
                </p>
              ) : (
                products.map((product) => {
                  const checked = form.productIds.includes(product.product_id);

                  return (
                    <Field
                      key={product.product_id}
                      orientation="horizontal"
                      className="cursor-pointer rounded-lg px-2 py-2 hover:bg-stone-50"
                    >
                      <input
                        id={`product-${product.product_id}`}
                        type="checkbox"
                        checked={checked}
                        onChange={(event) =>
                          onFormChange((current) => {
                            if (event.target.checked) {
                              return {
                                ...current,
                                productIds:
                                  current.type === "individual"
                                    ? [product.product_id]
                                    : current.productIds.includes(
                                          product.product_id,
                                        )
                                      ? current.productIds
                                      : [
                                          ...current.productIds,
                                          product.product_id,
                                        ],
                              };
                            }

                            return {
                              ...current,
                              productIds: current.productIds.filter(
                                (productId) =>
                                  productId !== product.product_id,
                              ),
                            };
                          })
                        }
                        className="size-4 shrink-0 accent-[#b80035]"
                      />

                      <FieldLabel
                        htmlFor={`product-${product.product_id}`}
                        className="min-w-0 flex-1 cursor-pointer"
                      >
                        <span className="truncate text-sm font-medium text-stone-700">
                          {product.name_prod}
                        </span>
                      </FieldLabel>

                      <span className="font-mono text-xs text-stone-500">
                        {formatPrice(product.price)}
                      </span>
                    </Field>
                  );
                })
              )}

            </FieldGroup>
          </FieldSet>

          {/* Error */}
          {formError && (
            <p
              role="alert"
              className="text-sm font-medium text-red-700"
            >
              {formError}
            </p>
          )}

          {/* Información */}
          <div className="rounded-xl bg-stone-50 px-3 py-2.5 text-xs leading-relaxed text-stone-500">
            Los cambios se guardan en Supabase y se publican en la tienda.
          </div>

          {/* Acciones */}
          <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="h-11 rounded-xl px-5 text-sm font-semibold text-stone-700 hover:bg-stone-50"
            >
              Cancelar
            </Button>

            <Button
              type="submit"
              className="h-11 rounded-xl bg-[#b80035] px-5 text-sm font-bold text-white hover:bg-[#9d002c]"
            >
              <Check size={17} aria-hidden="true" />

              {editingOfferId
                ? "Guardar cambios"
                : "Guardar oferta"}
            </Button>
          </div>

        </form>
      </DialogContent>
    </Dialog>
  );
}
