"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import {
  MAX_IMAGE_FILE_BYTES,
  MAX_IMAGE_SIZE_LABEL,
} from "@/lib/image-upload";

const STORAGE_BUCKET = "product-images";
const MAX_SERVER_ACTION_UPLOAD_BYTES = MAX_IMAGE_FILE_BYTES;

function getImageFileExtension(file: File): string {
  return file.name.match(/\.[a-zA-Z0-9]{1,10}$/)?.[0] ?? "";
}

function validateProductImages(files: File[]): string | null {
  if (
    files.some(
      (file) =>
        !file.type.startsWith("image/") || file.size > MAX_IMAGE_FILE_BYTES,
    )
  ) {
    return `Cada imagen debe ser válida y no superar ${MAX_IMAGE_SIZE_LABEL}.`;
  }
  if (
    files.reduce((total, file) => total + file.size, 0) >
    MAX_SERVER_ACTION_UPLOAD_BYTES
  ) {
    return `El tamaño total de las imágenes no puede superar ${MAX_IMAGE_SIZE_LABEL}.`;
  }
  return null;
}

function storagePathsFromUrls(urls: string[]): string[] {
  return urls
    .map((url) => extractStoragePath(url))
    .filter((path): path is string => path !== null);
}

export interface AdminProductWithImages {
  product_id: string;
  slug: string;
  name_prod: string;
  description_prod: string | null;
  category_id: string | null;
  image: string | null;
  available: boolean;
  featured: boolean;
  price: string;
  original_price: number | null;
  stock_quantity: number;
  benefits: string[];
  shades: string[];
  category_prod: string[] | null;
  display_order: number;
  created_at: string;
  updated_at: string;
  gallery: Array<{
    id: number;
    image_url: string;
    display_order: number;
  }>;
}

export interface AdminCategoryOption {
  id: string;
  name: string;
}

/** Crea un producto y sube sus imágenes a Supabase Storage */
export async function createProduct(formData: FormData) {
  const supabase = await createClient();

  const nameValue = formData.get("name");
  const descriptionValue = formData.get("description");
  const categoryValue = formData.get("category_id");
  const priceValue = formData.get("price");
  const categoryId =
    typeof categoryValue === "string" ? categoryValue : "";
  const price = typeof priceValue === "string" ? priceValue : "";
  const available = formData.get("available") === "true";
  const featured = formData.get("featured") === "true";
  const mainImageValue = formData.get("main_image");
  const galleryValues = formData.getAll("gallery_images");

  if (typeof nameValue !== "string" || !nameValue.trim()) {
    return { error: "El nombre del producto es obligatorio." };
  }
  if (!categoryId) return { error: "Selecciona una categoría." };
  if (!/^\d+(\.\d{1,2})?$/.test(price) || Number(price) <= 0) {
    return { error: "Escribe un precio válido mayor que cero." };
  }
  if (mainImageValue !== null && !(mainImageValue instanceof File)) {
    return { error: "El archivo de imagen principal no es válido." };
  }
  if (galleryValues.some((file) => !(file instanceof File))) {
    return { error: "Una de las imágenes de galería no es válida." };
  }

  const name = nameValue;
  const description =
    typeof descriptionValue === "string" ? descriptionValue : "";
  const mainImageFile =
    mainImageValue instanceof File && mainImageValue.size > 0
      ? mainImageValue
      : null;
  const galleryFiles = galleryValues.filter(
    (file): file is File => file instanceof File && file.size > 0,
  );
  if (!mainImageFile) {
    return { error: "Selecciona una imagen principal para el producto." };
  }
  const imageError = validateProductImages([mainImageFile, ...galleryFiles]);
  if (imageError) return { error: imageError };

  const slug = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  if (!slug) {
    return { error: "El nombre no permite generar un slug válido." };
  }
  const productId = crypto.randomUUID();

  // Subir imagen principal
  const mainImagePath = `${productId}/main-${crypto.randomUUID()}${getImageFileExtension(mainImageFile)}`;
  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(mainImagePath, mainImageFile);
  if (uploadError) {
    return {
      error: `Error al subir la imagen principal: ${uploadError.message}`,
    };
  }
  const mainImageUrl = supabase.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(mainImagePath).data.publicUrl;

  // Insertar producto
  const productInsert = {
    product_id: productId,
    slug,
    name_prod: name.trim(),
    description_prod: description.trim() || null,
    category_id: categoryId,
    image: mainImageUrl,
    available,
    featured,
    price,
    benefits: [],
    shades: [],
    category_prod: categoryId ? [categoryId] : null,
    display_order: 0,
  };

  const { data: insertedProduct, error: insertError } = await supabase
    .from("products")
    .insert(productInsert)
    .select()
    .single();

  if (insertError) {
    await supabase.storage.from(STORAGE_BUCKET).remove([mainImagePath]);
    return { error: `Error al crear el producto: ${insertError.message}` };
  }

  if (galleryFiles.length > 0) {
    const galleryPaths: string[] = [];
    for (const file of galleryFiles) {
      const filePath = `${productId}/gallery-${crypto.randomUUID()}${getImageFileExtension(file)}`;
      const { error: galleryUploadError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(filePath, file);
      if (galleryUploadError) {
        await supabase.storage
          .from(STORAGE_BUCKET)
          .remove([...galleryPaths, mainImagePath]);
        await supabase.from("products").delete().eq("product_id", productId);
        return {
          error: `Error al subir la imagen de galería: ${galleryUploadError.message}`,
        };
      }
      galleryPaths.push(filePath);
    }

    const galleryRows = galleryPaths.map((filePath, index) => ({
      products_id: productId,
      image_url: supabase.storage.from(STORAGE_BUCKET).getPublicUrl(filePath)
        .data.publicUrl,
      display_order: index,
    }));
    const { error: galleryInsertError } = await supabase
      .from("image")
      .insert(galleryRows);
    if (galleryInsertError) {
      await supabase.storage
        .from(STORAGE_BUCKET)
        .remove([...galleryPaths, mainImagePath]);
      await supabase.from("products").delete().eq("product_id", productId);
      return {
        error: `Error al guardar la galería: ${galleryInsertError.message}`,
      };
    }
  }

  revalidatePath("/admin/productos");
  revalidatePath("/catalogo");
  return { success: true, product: insertedProduct };
}

/** Actualiza un producto existente */
export async function updateProduct(
  productId: string,
  formData: FormData,
) {
  const supabase = await createClient();

  const nameValue = formData.get("name");
  const descriptionValue = formData.get("description");
  const categoryValue = formData.get("category_id");
  const priceValue = formData.get("price");
  const categoryId =
    typeof categoryValue === "string" ? categoryValue : "";
  const price = typeof priceValue === "string" ? priceValue : "";
  const available = formData.get("available") === "true";
  const featured = formData.get("featured") === "true";
  const mainImageValue = formData.get("main_image");
  const galleryValues = formData.getAll("gallery_images");

  if (typeof nameValue !== "string" || !nameValue.trim()) {
    return { error: "El nombre del producto es obligatorio." };
  }
  if (!categoryId) return { error: "Selecciona una categoría." };
  if (!/^\d+(\.\d{1,2})?$/.test(price) || Number(price) <= 0) {
    return { error: "Escribe un precio válido mayor que cero." };
  }
  if (mainImageValue !== null && !(mainImageValue instanceof File)) {
    return { error: "El archivo de imagen principal no es válido." };
  }
  if (galleryValues.some((file) => !(file instanceof File))) {
    return { error: "Una de las imágenes de galería no es válida." };
  }

  const name = nameValue;
  const description =
    typeof descriptionValue === "string" ? descriptionValue : "";
  const mainImageFile =
    mainImageValue instanceof File && mainImageValue.size > 0
      ? mainImageValue
      : null;
  const galleryFiles = galleryValues.filter(
    (file): file is File => file instanceof File && file.size > 0,
  );
  const imageError = validateProductImages([
    ...(mainImageFile ? [mainImageFile] : []),
    ...galleryFiles,
  ]);
  if (imageError) return { error: imageError };

  const slug = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  if (!slug) {
    return { error: "El nombre no permite generar un slug válido." };
  }

  let previousProductImage: string | null = null;
  if (mainImageFile) {
    const { data: currentProduct, error: productReadError } = await supabase
      .from("products")
      .select("image")
      .eq("product_id", productId)
      .single();
    if (productReadError) {
      return {
        error: `Error al buscar el producto: ${productReadError.message}`,
      };
    }
    previousProductImage = currentProduct.image;
  }

  let previousGallery: Array<{
    id: number;
    image_url: string;
    display_order: number;
  }> = [];
  if (galleryFiles.length > 0) {
    const { data, error: galleryReadError } = await supabase
      .from("image")
      .select("id, image_url, display_order")
      .eq("products_id", productId);
    if (galleryReadError) {
      return {
        error: `Error al leer la galería actual: ${galleryReadError.message}`,
      };
    }
    previousGallery = data ?? [];
  }

  let mainImagePath: string | null = null;
  let mainImageUrl: string | null = null;
  if (mainImageFile) {
    mainImagePath = `${productId}/main-${crypto.randomUUID()}${getImageFileExtension(mainImageFile)}`;
    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(mainImagePath, mainImageFile);
    if (uploadError) {
      return {
        error: `Error al subir la imagen principal: ${uploadError.message}`,
      };
    }
    mainImageUrl = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(mainImagePath).data.publicUrl;
  }

  const productUpdate: Record<string, unknown> = {
    slug,
    name_prod: name.trim(),
    description_prod: description.trim() || null,
    category_id: categoryId,
    available,
    featured,
    price,
    category_prod: [categoryId],
  };

  if (mainImageUrl) productUpdate.image = mainImageUrl;

  const { error: updateError } = await supabase
    .from("products")
    .update(productUpdate)
    .eq("product_id", productId);

  if (updateError) {
    if (mainImagePath) {
      await supabase.storage.from(STORAGE_BUCKET).remove([mainImagePath]);
    }
    return { error: `Error al actualizar el producto: ${updateError.message}` };
  }

  if (galleryFiles.length > 0) {
    const galleryPaths: string[] = [];
    for (const file of galleryFiles) {
      const filePath = `${productId}/gallery-${crypto.randomUUID()}${getImageFileExtension(file)}`;
      const { error: galleryUploadError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(filePath, file);
      if (galleryUploadError) {
        await supabase.storage.from(STORAGE_BUCKET).remove(galleryPaths);
        return {
          success: true,
          warning: `Los datos del producto se guardaron, pero no se pudo subir la galería: ${galleryUploadError.message}`,
        };
      }
      galleryPaths.push(filePath);
    }

    const { data: insertedGallery, error: galleryInsertError } = await supabase
      .from("image")
      .insert(
        galleryPaths.map((filePath, index) => ({
          products_id: productId,
          image_url: supabase.storage.from(STORAGE_BUCKET).getPublicUrl(filePath)
            .data.publicUrl,
          display_order: index,
        })),
      )
      .select("id");
    if (galleryInsertError) {
      await supabase.storage.from(STORAGE_BUCKET).remove(galleryPaths);
      return {
        success: true,
        warning: `Los datos del producto se guardaron, pero no se pudo guardar la galería: ${galleryInsertError.message}`,
      };
    }

    const oldIds = previousGallery.map((image) => image.id);
    if (oldIds.length > 0) {
      const { error: oldGalleryDeleteError } = await supabase
        .from("image")
        .delete()
        .in("id", oldIds);
      if (oldGalleryDeleteError) {
        const newIds = (insertedGallery ?? []).map((image) => image.id);
        await supabase.from("image").delete().in("id", newIds);
        await supabase.storage.from(STORAGE_BUCKET).remove(galleryPaths);
        return {
          success: true,
          warning: `Los datos del producto se guardaron, pero no se pudo reemplazar la galería: ${oldGalleryDeleteError.message}`,
        };
      }
    }

    const oldPaths = storagePathsFromUrls(
      previousGallery.map((image) => image.image_url),
    );
    if (oldPaths.length) {
      const { error: cleanupError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .remove(oldPaths);
      if (cleanupError) {
        revalidatePath("/admin/productos");
        revalidatePath("/catalogo");
        return {
          success: true,
          warning: `La galería se actualizó, pero no se pudieron borrar imágenes anteriores: ${cleanupError.message}`,
        };
      }
    }
  }

  if (previousProductImage && mainImageUrl) {
    const oldMainPath = extractStoragePath(previousProductImage);
    if (oldMainPath) {
      const { error: cleanupError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .remove([oldMainPath]);
      if (cleanupError) {
        revalidatePath("/admin/productos");
        revalidatePath("/catalogo");
        return {
          success: true,
          warning: `El producto se actualizó, pero no se pudo borrar su imagen anterior: ${cleanupError.message}`,
        };
      }
    }
  }

  revalidatePath("/admin/productos");
  revalidatePath("/catalogo");
  return { success: true };
}

export async function updateProductFlag(
  productId: string,
  field: "available" | "featured",
  value: boolean,
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("products")
    .update({ [field]: value })
    .eq("product_id", productId);

  if (error) {
    return { error: `Error al actualizar el producto: ${error.message}` };
  }

  revalidatePath("/admin/productos");
  revalidatePath("/catalogo");
  return { success: true };
}

/** Elimina un producto y sus imágenes de Storage */
export async function deleteProduct(productId: string) {
  const supabase = await createClient();

  const { data: product, error: productReadError } = await supabase
    .from("products")
    .select("image")
    .eq("product_id", productId)
    .single();

  if (productReadError) {
    return {
      error: `Error al buscar el producto: ${productReadError.message}`,
    };
  }

  const { data: gallery, error: galleryReadError } = await supabase
    .from("image")
    .select("image_url, display_order")
    .eq("products_id", productId);
  if (galleryReadError) {
    return {
      error: `Error al buscar las imágenes del producto: ${galleryReadError.message}`,
    };
  }

  const { error: galleryDeleteError } = await supabase
    .from("image")
    .delete()
    .eq("products_id", productId);
  if (galleryDeleteError) {
    return {
      error: `Error al eliminar las imágenes de galería: ${galleryDeleteError.message}`,
    };
  }

  const { error } = await supabase
    .from("products")
    .delete()
    .eq("product_id", productId);

  if (error) {
    if (gallery?.length) {
      const { error: restoreError } = await supabase.from("image").insert(
        gallery.map((image) => ({
          products_id: productId,
          image_url: image.image_url,
          display_order: image.display_order,
        })),
      );
      if (restoreError) {
        return {
          error: `No se pudo eliminar el producto (${error.message}) ni restaurar su galería (${restoreError.message}).`,
        };
      }
    }
    return { error: `Error al eliminar el producto: ${error.message}` };
  }

  const filesToDelete = storagePathsFromUrls([
    ...(product.image ? [product.image] : []),
    ...(gallery ?? []).map((image) => image.image_url),
  ]);

  revalidatePath("/admin/productos");
  revalidatePath("/catalogo");
  if (filesToDelete.length) {
    const { error: storageError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .remove(filesToDelete);
    if (storageError) {
      return {
        success: true,
        warning: `El producto se eliminó, pero no se pudieron borrar algunas imágenes: ${storageError.message}`,
      };
    }
  }
  return { success: true };
}

/** Carga todos los productos con sus imágenes de galería */
export async function getAdminProducts(): Promise<{
  products: AdminProductWithImages[];
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) {
    return { products: [], error: error.message };
  }

  const productsWithGallery: AdminProductWithImages[] = [];
  for (const product of data ?? []) {
    const { data: gallery, error: galleryError } = await supabase
      .from("image")
      .select("id, image_url, display_order")
      .eq("products_id", product.product_id)
      .order("display_order", { ascending: true });
    if (galleryError) {
      return { products: [], error: galleryError.message };
    }

    productsWithGallery.push({
      ...product,
      gallery: (gallery ?? []).map((g) => ({
        id: g.id,
        image_url: g.image_url,
        display_order: g.display_order,
      })),
    });
  }

  return { products: productsWithGallery, error: null };
}

/** Carga las categorías activas */
export async function getAdminCategories(): Promise<{
  categories: AdminCategoryOption[];
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("categories")
    .select("id, name")
    .eq("active", true)
    .order("display_order", { ascending: true });

  if (error) {
    return { categories: [], error: error.message };
  }

  return {
    categories: (data ?? []).map((c) => ({ id: c.id, name: c.name })),
    error: null,
  };
}

function extractStoragePath(publicUrl: string): string | null {
  const match = publicUrl.match(/\/object\/public\/product-images\/(.+)/);
  return match?.[1] ?? null;
}
