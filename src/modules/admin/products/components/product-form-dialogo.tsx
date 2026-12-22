"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import { Check, ImagePlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Field,
  FieldLabel,
  FieldDescription,
  FieldGroup,
} from "@/components/ui/field";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  AdminCategoryOption,
  AdminProductWithImages,
} from "../actions";

interface GalleryImagePreview {
  image_url: string;
  file: File;
  display_order: number;
}

export interface ProductFormDialogProps {
  open: boolean;
  editingId: string | null;
  initialProduct: AdminProductWithImages | null;
  initialCategories: AdminCategoryOption[];
  onClose: () => void;
  onCreate: (formData: FormData) => void;
  onUpdate: (formData: FormData) => void;
  isSubmitting: boolean;
  formError?: string;
}

export function ProductFormDialog({
  open,
  editingId,
  initialProduct,
  initialCategories,
  onClose,
  onCreate,
  onUpdate,
  isSubmitting,
  formError = "",
}: ProductFormDialogProps) {
  const [name, setName] = useState(initialProduct?.name_prod ?? "");
  const [description, setDescription] = useState(
    initialProduct?.description_prod ?? "",
  );
  const [categoryId, setCategoryId] = useState(
    initialProduct?.category_id ?? "",
  );
  const [price, setPrice] = useState(initialProduct?.price ?? "");
  const [available, setAvailable] = useState(
    initialProduct?.available ?? true,
  );
  const [featured, setFeatured] = useState(
    initialProduct?.featured ?? false,
  );
  const [mainImageFile, setMainImageFile] = useState<File | null>(null);
  const [mainImagePreview, setMainImagePreview] = useState<string | null>(
    initialProduct?.image ?? null,
  );
  const [galleryImages, setGalleryImages] = useState<GalleryImagePreview[]>([]);
  const [error, setError] = useState<string | null>(null);
  const objectUrls = useRef(new Set<string>());

  useEffect(
    () => () => {
      objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
    },
    [],
  );

  const categoryOptions = initialCategories;

  function handleMainImageChange(file: File | null) {
    setMainImageFile(file);
    if (file) {
      const url = URL.createObjectURL(file);
      objectUrls.current.add(url);
      setMainImagePreview(url);
    } else {
      setMainImagePreview(null);
    }
  }

  function handleGalleryChange(files: FileList | null) {
    if (!files?.length) return;
    const added: GalleryImagePreview[] = Array.from(files).map((file) => {
      const url = URL.createObjectURL(file);
      objectUrls.current.add(url);
      return { image_url: url, file, display_order: 0 };
    });
    setGalleryImages((current) => [
      ...current,
      ...added.map((img, index) => ({ ...img, display_order: current.length + index })),
    ]);
  }

  function removeGalleryImage(index: number) {
    setGalleryImages((current) => {
      const removed = current[index];
      if (removed) {
        objectUrls.current.delete(removed.image_url);
        URL.revokeObjectURL(removed.image_url);
      }
      return current
        .filter((_, itemIndex) => itemIndex !== index)
        .map((item, itemIndex) => ({ ...item, display_order: itemIndex }));
    });
  }

  function buildFormData(): FormData {
    const formData = new FormData();
    formData.append("name", name);
    formData.append("description", description);
    formData.append("category_id", categoryId);
    formData.append("price", price);
    formData.append("available", available ? "true" : "false");
    formData.append("featured", featured ? "true" : "false");
    if (mainImageFile) {
      formData.append("main_image", mainImageFile);
    }
    galleryImages.forEach((img) => {
      formData.append("gallery_images", img.file);
    });
    return formData;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const formData = buildFormData();
    try {
      if (editingId) {
        await onUpdate(formData);
      } else {
        await onCreate(formData);
      }
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Error desconocido");
      }
    }
  }

  const displayedGallery =
    galleryImages.length > 0
      ? galleryImages.map((image) => ({
          image_url: image.image_url,
          file: image.file,
        }))
      : (initialProduct?.gallery ?? []).map((image) => ({
          image_url: image.image_url,
          file: null,
        }));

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
            disabled={isSubmitting}
            className="size-10 rounded-full bg-stone-100 text-stone-600 hover:bg-stone-200"
          >
            <X size={19} aria-hidden="true" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 px-5 py-5 sm:px-7">
          {(formError || error) && (
            <p
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {formError || error}
            </p>
          )}

          <FieldGroup className="grid gap-4 sm:grid-cols-[1fr_180px]">
            <Field>
              <FieldLabel htmlFor="name_prod">
                Nombre del producto
                <span className="text-[#b80035]">*</span>
              </FieldLabel>
              <Input
                id="name_prod"
                required
                autoFocus
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Ej. VFX Pro Base"
                className="admin-input"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="price">
                Precio (USD)
                <span className="text-[#b80035]">*</span>
              </FieldLabel>
              <Input
                id="price"
                required
                type="number"
                min="0.01"
                step="0.01"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                placeholder="0.00"
                className="admin-input"
              />
            </Field>
          </FieldGroup>

          <Field>
            <FieldLabel htmlFor="description_prod">Descripción</FieldLabel>
            <Textarea
              id="description_prod"
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe brevemente el producto..."
              className="admin-input resize-y"
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="category_id">
              Categoría
              <span className="text-[#b80035]">*</span>
            </FieldLabel>
            <Select
              required
              value={categoryId || null}
              onValueChange={(value) => setCategoryId(value ?? "")}
            >
              <SelectTrigger
                id="category_id"
                className="admin-input h-11 w-full"
              >
                <SelectValue placeholder="Selecciona una categoría">
                  {
                    categoryOptions.find(
                      (category) => category.id === categoryId,
                    )?.name
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {categoryOptions.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field>
            <FieldLabel htmlFor="product_images">
              Imágenes del producto
              {editingId === null && !mainImageFile && (
                <span className="text-[#b80035]">*</span>
              )}
            </FieldLabel>
            <Input
              id="product_images"
              type="file"
              accept="image/*"
              multiple
              required={editingId === null && !mainImageFile}
              onChange={(event) => {
                const files = event.target.files;
                if (!files || files.length === 0) return;
                const mainImage = files[0];
                handleMainImageChange(mainImage);
                if (files.length > 1) {
                  const galleryFiles = new DataTransfer();
                  Array.from(files)
                    .slice(1)
                    .forEach((file) => galleryFiles.items.add(file));
                  handleGalleryChange(galleryFiles.files);
                }
                event.currentTarget.value = "";
              }}
              className="admin-input file:mr-3 file:rounded-lg file:border-0 file:bg-[#fff0f3] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#9b1433]"
            />
            <FieldDescription>
              Selecciona una o varias imágenes. La primera será la imagen
              principal y las demás se añadirán a la galería.
            </FieldDescription>
          </Field>

          <div className="space-y-2">
            <p className="text-sm font-semibold">Imagen principal</p>
            <div className="relative size-28 overflow-hidden rounded-xl border border-stone-200 bg-stone-100">
              {mainImagePreview ? (
                <Image
                  src={mainImagePreview}
                  alt="Imagen principal del producto"
                  fill
                  unoptimized
                  sizes="112px"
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

          {displayedGallery.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-semibold">
                Galería de imágenes
                <span className="ml-1 text-xs font-normal text-stone-400">
                  ({displayedGallery.length})
                </span>
              </p>
              <ul className="flex flex-wrap gap-3" aria-label="Imágenes de galería">
                {displayedGallery.map((image, index) => (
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
                    {image.file && (
                      <Button
                        type="button"
                        variant="secondary"
                        size="icon"
                        aria-label={`Quitar imagen ${index + 1}`}
                        onClick={() => removeGalleryImage(index)}
                        className="absolute right-1 top-1 size-6 rounded-full bg-white/95 text-stone-700 shadow-sm hover:bg-white"
                      >
                        <X size={13} aria-hidden="true" />
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <FieldGroup className="grid gap-3 rounded-2xl bg-stone-50 p-4 sm:grid-cols-2">
            <Field orientation="horizontal">
              <div className="flex-1">
                <FieldLabel htmlFor="available">Disponible</FieldLabel>
                <FieldDescription>Mostrar para compra</FieldDescription>
              </div>
              <Switch
                id="available"
                checked={available}
                onCheckedChange={setAvailable}
              />
            </Field>
            <Field orientation="horizontal">
              <div className="flex-1">
                <FieldLabel htmlFor="featured">Producto destacado</FieldLabel>
                <FieldDescription>Resaltar en el catálogo</FieldDescription>
              </div>
              <Switch
                id="featured"
                checked={featured}
                onCheckedChange={setFeatured}
              />
            </Field>
          </FieldGroup>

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
              {isSubmitting ? "Guardando…" : editingId === null ? "Añadir producto" : "Guardar cambios"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
