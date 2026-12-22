
"use client";

import type { FormEvent } from "react";
import { AppImage as Image } from "@/components/app-image";
import { Check, Upload, X } from "lucide-react";
import {
  isImageFileTooLarge,
  MAX_IMAGE_SIZE_LABEL,
} from "@/lib/image-upload";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field";

export interface CategoryForm {
  name: string;
  image: string;
  imageFile: File | null;
}

interface CategoryFormDialogProps {
  open: boolean;
  editingId: string | null;
  form: CategoryForm;
  formError: string;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onFormChange: (updater: (current: CategoryForm) => CategoryForm) => void;
  onMakePreviewUrl: (file: File) => string;
}

export function CategoryFormDialog({
  open,
  editingId,
  form,
  formError,
  isSubmitting,
  onClose,
  onSubmit,
  onFormChange,
  onMakePreviewUrl,
}: CategoryFormDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="top-auto bottom-0 max-h-[94dvh] w-full max-w-lg translate-y-0 overflow-y-auto rounded-t-3xl bg-white p-0 shadow-2xl sm:top-1/2 sm:bottom-auto sm:max-w-lg sm:-translate-y-1/2 sm:rounded-3xl"
      >
        {/* Encabezado */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-stone-100 bg-white/95 px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#b80035]">
              Catálogo
            </p>

            <DialogTitle
              id="category-form-title"
              className="mt-0.5 font-heading text-xl font-bold"
            >
              {editingId !== null
                ? "Editar categoría"
                : "Nueva categoría"}
            </DialogTitle>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Cerrar formulario"
            className="size-10 rounded-full bg-stone-100 text-stone-600 hover:bg-stone-200"
          >
            <X size={19} aria-hidden="true" />
          </Button>
        </div>

        <form onSubmit={onSubmit} className="space-y-5 p-5 sm:p-6">

          {/* Nombre de la categoría */}
          <Field>
            <FieldLabel htmlFor="category-name">
              Nombre de la categoría
              <span className="ml-1 text-[#b80035]">*</span>
            </FieldLabel>

            <Input
              id="category-name"
              required
              autoFocus
              value={form.name}
              onChange={(event) =>
                onFormChange((current) => ({
                  ...current,
                  name: event.target.value,
                }))
              }
              placeholder="Ej. Maquillaje"
              className="admin-input"
            />
          </Field>

          {/* Imagen de portada */}
          <Field>
            <FieldLabel>
              Imagen de portada
              <span className="ml-1 text-[#b80035]">*</span>
            </FieldLabel>

            <div className="flex items-center gap-4">
              {/* Vista previa */}
              <div className="relative size-24 shrink-0 overflow-hidden rounded-2xl border border-stone-200 bg-stone-100">
                {form.image ? (
                  <Image
                    src={form.image}
                    alt="Vista previa de categoría"
                    fill
                    unoptimized
                    sizes="96px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center text-stone-400">
                    <Upload size={20} aria-hidden="true" />
                    <span className="mt-1 text-[10px]">
                      Sin imagen
                    </span>
                  </div>
                )}
              </div>

              {/* Selector de archivo */}
              <label
                htmlFor="category-image"
                className="flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-stone-300 px-3 text-center text-xs font-semibold text-stone-600 transition-colors hover:border-[#b80035] hover:bg-[#fff6f3]"
              >
                <Upload size={16} aria-hidden="true" />
                {form.image ? "Cambiar imagen" : "Seleccionar archivo"}

                <input
                  id="category-image"
                  type="file"
                  accept="image/*"
                  required={!form.image}
                  className="sr-only"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (!file) return;
                    if (isImageFileTooLarge(file)) {
                      event.currentTarget.value = "";
                      return;
                    }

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

            {form.image && (
              <FieldDescription className="truncate">
                {form.imageFile?.name ?? "Imagen actual"}
              </FieldDescription>
            )}
            <FieldDescription>
              La imagen no puede superar {MAX_IMAGE_SIZE_LABEL}.
            </FieldDescription>
          </Field>

          {/* Error */}
          {formError && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {formError}
            </p>
          )}

          {/* Acciones */}
          <div className="flex flex-col-reverse gap-2 border-t border-stone-100 pt-4 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
              className="h-11 rounded-xl px-5 text-sm font-semibold text-stone-600 hover:bg-stone-50"
            >
              Cancelar
            </Button>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-11 rounded-xl bg-[#b80035] px-5 text-sm font-bold text-white hover:bg-[#9d002c]"
            >
              <Check size={17} aria-hidden="true" />

              {isSubmitting
                ? "Guardando…"
                : editingId !== null
                  ? "Guardar cambios"
                  : "Crear categoría"}
            </Button>
          </div>

        </form>
      </DialogContent>
    </Dialog>
  );
}
