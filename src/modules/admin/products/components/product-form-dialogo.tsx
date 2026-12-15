"use client";

import Image from "next/image";
import { Check, ImagePlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  demoCategoryData,
  type AdminGalleryImage as GalleryImage,
} from "@/modules/admin/mock-data";
import type { FormEvent, ReactNode } from "react";

export interface ProductForm {
  name_prod: string;
  description_prod: string;
  category_id: string;
  image: string;
  imageFile: File | null;
  available: boolean;
  featured: boolean;
  price: string;
  gallery: GalleryImage[];
}

interface ProductFormDialogProps {
  open: boolean;
  editingId: number | null;
  form: ProductForm;
  formError: string;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onFormChange: (updater: (current: ProductForm) => ProductForm) => void;
  onAddGalleryFiles: (files: FileList | null) => void;
  onRemoveGalleryImage: (index: number) => void;
  onMakePreviewUrl: (file: File) => string;
}

export function ProductFormDialog({
  open,
  editingId,
  form,
  formError,
  onClose,
  onSubmit,
  onFormChange,
  onAddGalleryFiles,
  onRemoveGalleryImage,
  onMakePreviewUrl,
}: ProductFormDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="top-auto bottom-0 max-h-[94dvh] w-full max-w-2xl translate-y-0 overflow-y-auto rounded-t-3xl bg-white p-0 shadow-2xl sm:top-1/2 sm:bottom-auto sm:max-w-2xl sm:-translate-y-1/2 sm:rounded-3xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-stone-100 bg-white/95 px-5 py-4 backdrop-blur sm:px-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#b80035]">
              Catálogo
            </p>
            <DialogTitle
              id="product-form-title"
              className="mt-0.5 font-heading text-xl font-bold"
            >
              {editingId === null ? "Añadir producto" : "Editar producto"}
            </DialogTitle>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Cerrar formulario"
            className="size-10 rounded-full bg-stone-100 text-stone-600 hover:bg-stone-200"
          >
            <X size={19} aria-hidden="true" />
          </Button>
        </div>

        <form onSubmit={onSubmit} className="space-y-5 px-5 py-5 sm:px-7">
          <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
            <FormField label="Nombre del producto" required>
              <Input
                required
                autoFocus
                value={form.name_prod}
                onChange={(event) =>
                  onFormChange((current) => ({
                    ...current,
                    name_prod: event.target.value,
                  }))
                }
                placeholder="Ej. VFX Pro Base"
                className="admin-input"
              />
            </FormField>
            <FormField label="Precio (USD)" required>
              <Input
                required
                type="number"
                min="0.01"
                step="0.01"
                value={form.price}
                onChange={(event) =>
                  onFormChange((current) => ({
                    ...current,
                    price: event.target.value,
                  }))
                }
                placeholder="0.00"
                className="admin-input"
              />
            </FormField>
          </div>

          <FormField label="Descripción">
            <Textarea
              rows={3}
              value={form.description_prod}
              onChange={(event) =>
                onFormChange((current) => ({
                  ...current,
                  description_prod: event.target.value,
                }))
              }
              placeholder="Describe brevemente el producto..."
              className="admin-input resize-y"
            />
          </FormField>

          <FormField label="Categoría" required>
            <Select
              required
              value={form.category_id || null}
              onValueChange={(value) =>
                onFormChange((current) => ({
                  ...current,
                  category_id: value ?? "",
                }))
              }
            >
              <SelectTrigger
                aria-label="Selecciona una categoría"
                className="admin-input h-11 w-full"
              >
                <SelectValue placeholder="Selecciona una categoría">
                  {
                    demoCategoryData.find(
                      (category) =>
                        String(category.id) === form.category_id,
                    )?.name
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {demoCategoryData.map((category) => (
                  <SelectItem
                    key={category.id}
                    value={String(category.id)}
                  >
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <div className="grid gap-4 sm:grid-cols-[120px_1fr]">
            <div>
              <span className="mb-2 block text-sm font-semibold">
                Imagen principal
              </span>
              <div className="relative aspect-square overflow-hidden rounded-xl border border-stone-200 bg-stone-100">
                {form.image.trim() ? (
                  <Image
                    src={form.image.trim()}
                    alt="Vista previa del producto"
                    fill
                    unoptimized
                    sizes="120px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center text-stone-400">
                    <ImagePlus size={23} aria-hidden="true" />
                    <span className="mt-1 text-[10px]">Sin imagen</span>
                  </div>
                )}
              </div>
            </div>
            <div className="flex flex-col justify-end">
              <FormField
                label="Archivo de imagen"
                required={editingId === null && !form.image}
              >
                <Input
                  type="file"
                  accept="image/*"
                  required={editingId === null && !form.image}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (!file) return;
                    onFormChange((current) => ({
                      ...current,
                      image: onMakePreviewUrl(file),
                      imageFile: file,
                    }));
                  }}
                  className="admin-input file:mr-3 file:rounded-lg file:border-0 file:bg-[#fff0f3] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#9b1433]"
                />
              </FormField>
              <p className="mt-2 text-xs leading-relaxed text-stone-400">
                Selecciona un archivo de imagen desde tu dispositivo. Al
                conectar Storage se subirá desde aquí.
              </p>
            </div>
          </div>

          <FormField label="Galería de imágenes">
            <Input
              type="file"
              accept="image/*"
              multiple
              onChange={(event) => {
                onAddGalleryFiles(event.target.files);
                event.currentTarget.value = "";
              }}
              className="admin-input file:mr-3 file:rounded-lg file:border-0 file:bg-[#fff0f3] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#9b1433]"
            />
            <span className="mt-1 block text-xs text-stone-400">
              Puedes seleccionar varias imágenes; el orden de selección se
              usará para `image.display_order`.
            </span>
          </FormField>

          {form.gallery.length > 0 && (
            <ul
              className="flex flex-wrap gap-3"
              aria-label="Imágenes de galería"
            >
              {form.gallery.map((image, index) => (
                <li
                  key={`${image.image_url}-${index}`}
                  className="relative size-20 overflow-hidden rounded-xl border border-stone-200 bg-stone-100"
                >
                  <Image
                    src={image.image_url}
                    alt={`Imagen de galería ${index + 1}`}
                    fill
                    unoptimized
                    sizes="80px"
                    className="object-cover"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon"
                    aria-label={`Quitar imagen ${index + 1} de la galería`}
                    onClick={() => onRemoveGalleryImage(index)}
                    className="absolute right-1 top-1 size-6 rounded-full bg-white/95 text-stone-700 shadow-sm hover:bg-white"
                  >
                    <X size={13} aria-hidden="true" />
                  </Button>
                </li>
              ))}
            </ul>
          )}

          <div className="grid gap-3 rounded-2xl bg-stone-50 p-4 sm:grid-cols-2">
            <ToggleSetting
              title="Disponible"
              description="Mostrar para compra en la tienda"
              checked={form.available}
              onChange={(checked) =>
                onFormChange((current) => ({
                  ...current,
                  available: checked,
                }))
              }
            />
            <ToggleSetting
              title="Producto destacado"
              description="Resaltar en el catálogo"
              checked={form.featured}
              onChange={(checked) =>
                onFormChange((current) => ({
                  ...current,
                  featured: checked,
                }))
              }
            />
          </div>

          {formError && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {formError}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 border-t border-stone-100 pt-4 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="h-11 rounded-xl px-5 text-sm font-semibold text-stone-600 hover:bg-stone-50"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="h-11 rounded-xl bg-[#b80035] px-5 text-sm font-bold text-white hover:bg-[#9d002c]"
            >
              <Check size={17} aria-hidden="true" />
              {editingId === null ? "Añadir producto" : "Guardar cambios"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* ---------- Subcomponentes privados ---------- */

function FormField({
  label,
  required = false,
  children,
}: {
  label: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      {required && <span className="ml-1 text-[#b80035]">*</span>}
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

function ToggleSetting({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="mt-0.5 text-xs text-stone-500">{description}</p>
      </div>
      <Button
        type="button"
        variant="ghost"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
          checked ? "bg-[#b80035]" : "bg-stone-300"
        }`}
      >
        <span
          className={`absolute top-0.5 size-5 rounded-full bg-white shadow-sm transition-transform ${
            checked ? "translate-x-5" : "translate-x-0.5"
          }`}
        />
      </Button>
    </div>
  );
}