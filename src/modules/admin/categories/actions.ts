"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  MAX_IMAGE_FILE_BYTES,
  MAX_IMAGE_SIZE_LABEL,
} from "@/lib/image-upload";
import type { AdminCategory } from "./types";

const STORAGE_BUCKET = "product-images";

export async function getAdminCategoryRecords(): Promise<{
  categories: AdminCategory[];
  error: string | null;
}> {
  const supabase = await createClient();
  const [{ data: categories, error: categoryError }, { data: products, error: productError }] =
    await Promise.all([
      supabase
        .from("categories")
        .select("id, name, image_url, display_order")
        .eq("active", true)
        .order("display_order", { ascending: true }),
      supabase.from("products").select("category_id"),
    ]);

  const error = categoryError ?? productError;
  if (error) return { categories: [], error: error.message };

  const productCounts = new Map<string, number>();
  for (const product of products ?? []) {
    if (product.category_id) {
      productCounts.set(
        product.category_id,
        (productCounts.get(product.category_id) ?? 0) + 1,
      );
    }
  }

  return {
    categories: (categories ?? []).map((category) => ({
      id: category.id,
      name: category.name,
      image: category.image_url ?? "",
      productCount: productCounts.get(category.id) ?? 0,
    })),
    error: null,
  };
}

export async function saveAdminCategory(
  categoryId: string | null,
  formData: FormData,
) {
  const supabase = await createClient();
  const name = formData.get("name");
  const imageFile = formData.get("image");

  if (typeof name !== "string" || !name.trim()) {
    return { error: "El nombre de la categoría es obligatorio." };
  }

  if (imageFile !== null && !(imageFile instanceof File)) {
    return { error: "El archivo de imagen no es válido." };
  }
  if (
    imageFile instanceof File &&
    imageFile.size > 0 &&
    (!imageFile.type.startsWith("image/") ||
      imageFile.size > MAX_IMAGE_FILE_BYTES)
  ) {
    return {
      error: `La imagen debe ser válida y no superar ${MAX_IMAGE_SIZE_LABEL}.`,
    };
  }

  const trimmedName = name.trim();
  const slug = trimmedName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  if (!slug) {
    return { error: "El nombre no permite generar un identificador válido." };
  }

  const categoryIdToSave = categoryId ?? crypto.randomUUID();
  const selectedFile =
    imageFile instanceof File && imageFile.size > 0 ? imageFile : null;
  let previousImageUrl: string | null = null;
  if (categoryId && selectedFile) {
    const { data: currentCategory, error: categoryReadError } = await supabase
      .from("categories")
      .select("image_url")
      .eq("id", categoryId)
      .single();
    if (categoryReadError) {
      return {
        error: `Error al buscar la categoría: ${categoryReadError.message}`,
      };
    }
    previousImageUrl = currentCategory.image_url;
  }

  let uploadedPath: string | null = null;
  let imageUrl: string | undefined;

  if (selectedFile) {
    const extension = selectedFile.name.match(/\.[a-zA-Z0-9]+$/)?.[0] ?? "";
    uploadedPath = `categories/${categoryIdToSave}/${crypto.randomUUID()}${extension}`;
    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(uploadedPath, selectedFile);

    if (uploadError) {
      return { error: `Error al subir la imagen: ${uploadError.message}` };
    }
    imageUrl = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(uploadedPath).data.publicUrl;
  }

  const categoryData: {
    name: string;
    slug: string;
    image_url?: string;
    updated_at?: string;
    active: boolean;
  } = {
    name: trimmedName,
    slug,
    active: true,
  };
  if (imageUrl) {
    categoryData.image_url = imageUrl;
    categoryData.updated_at = new Date().toISOString();
  }
  if (!categoryId && !imageUrl) {
    return { error: "Selecciona una imagen para la categoría." };
  }

  const query = categoryId
    ? supabase.from("categories").update(categoryData).eq("id", categoryId)
    : supabase.from("categories").insert({
        id: categoryIdToSave,
        ...categoryData,
        display_order: 0,
      });
  const { error: saveError } = await query;

  if (saveError) {
    let cleanupMessage = "";
    if (uploadedPath) {
      const { error: cleanupError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .remove([uploadedPath]);
      if (cleanupError) {
        cleanupMessage = ` También falló la limpieza de la imagen temporal: ${cleanupError.message}`;
      }
    }
    return {
      error: `Error al guardar la categoría: ${saveError.message}.${cleanupMessage}`,
    };
  }

  revalidatePath("/admin/categorias");
  revalidatePath("/admin/productos");
  revalidatePath("/catalogo");
  if (previousImageUrl) {
    const previousPath = extractStoragePath(previousImageUrl);
    if (previousPath) {
      const { error: cleanupError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .remove([previousPath]);
      if (cleanupError) {
        return {
          success: true,
          warning: `La categoría se guardó, pero no se pudo borrar su imagen anterior: ${cleanupError.message}`,
        };
      }
    }
  }
  return { success: true };
}

export async function deleteAdminCategory(categoryId: string) {
  const supabase = await createClient();
  const [{ data: category, error: categoryReadError }, { data: products, error: productsError }] =
    await Promise.all([
      supabase
        .from("categories")
        .select("image_url")
        .eq("id", categoryId)
        .single(),
      supabase
        .from("products")
        .select("product_id")
        .eq("category_id", categoryId),
    ]);

  if (categoryReadError || productsError) {
    return {
      error: `Error al verificar la categoría: ${(categoryReadError ?? productsError)?.message}`,
    };
  }
  if (products?.length) {
    return {
      error: `No se puede eliminar: ${products.length} productos todavía usan esta categoría.`,
    };
  }

  const { error: deleteError } = await supabase
    .from("categories")
    .delete()
    .eq("id", categoryId);
  if (deleteError) {
    return { error: `Error al eliminar la categoría: ${deleteError.message}` };
  }
  revalidatePath("/admin/categorias");
  revalidatePath("/admin/productos");
  revalidatePath("/catalogo");

  if (category?.image_url) {
    const path = extractStoragePath(category.image_url);
    if (path) {
      const { error: storageError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .remove([path]);
      if (storageError) {
        return {
          success: true,
          warning: `La categoría se eliminó, pero no se pudo borrar su imagen: ${storageError.message}`,
        };
      }
    }
  }

  return { success: true };
}

function extractStoragePath(publicUrl: string): string | null {
  const match = publicUrl.match(/\/object\/public\/product-images\/(.+)/);
  return match?.[1] ?? null;
}
