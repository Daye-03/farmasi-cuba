
"use client";

import type { Dispatch, FormEvent, SetStateAction } from "react";
import { Check, X } from "lucide-react";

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

import {
  demoProductData,
  type AdminOffer,
} from "@/modules/admin/mock-data";

export type OfferForm = {
  name: string;
  type: AdminOffer["type"];
  discount: string;
  productIds: number[];
};

interface OfferFormDialogProps {
  open: boolean;
  editingOfferId: string | null;
  form: OfferForm;
  formError: string;
  onClose: () => void;
  onFormChange: Dispatch<SetStateAction<OfferForm>>;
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
  onClose,
  onFormChange,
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

              {demoProductData.map((product) => {
                const checked = form.productIds.includes(product.id);

                return (
                  <Field
                    key={product.id}
                    orientation="horizontal"
                    className="cursor-pointer rounded-lg px-2 py-2 hover:bg-stone-50"
                  >
                    <input
                      id={`product-${product.id}`}
                      type="checkbox"
                      checked={checked}
                      onChange={(event) =>
                        onFormChange((current) => {
                          if (event.target.checked) {
                            return {
                              ...current,
                              productIds:
                                current.type === "individual"
                                  ? [product.id]
                                  : current.productIds.includes(product.id)
                                    ? current.productIds
                                    : [...current.productIds, product.id],
                            };
                          }

                          return {
                            ...current,
                            productIds: current.productIds.filter(
                              (productId) => productId !== product.id,
                            ),
                          };
                        })
                      }
                      className="size-4 shrink-0 accent-[#b80035]"
                    />

                    <FieldLabel
                      htmlFor={`product-${product.id}`}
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
              })}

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
            En esta demostración la oferta se guarda solo en memoria;
            no se publica en la tienda.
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
