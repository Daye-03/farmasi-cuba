"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

const STORAGE_BUCKET = "product-images";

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

  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const categoryId = (formData.get("category_id") as string) || null;
  const price = formData.get("price") as string;
  const available = formData.get("available") === "true";
  const featured = formData.get("featured") === "true";
  const mainImageFile = formData.get("main_image") as File | null;
  const galleryFiles = formData.getAll("gallery_images") as File[];

  if (!name?.trim()) {
    return { error: "El nombre del producto es obligatorio." };
  }

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  const productId = crypto.randomUUID();

  // Subir imagen principal
  let mainImageUrl: string | null = null;
  if (mainImageFile) {
    const filePath = `${productId}/main-${mainImageFile.name}`;
    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, mainImageFile);
    if (uploadError) {
      return {
        error: `Error al subir la imagen principal: ${uploadError.message}`,
      };
    }
    const { data: urlData } = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(filePath);
    mainImageUrl = urlData.publicUrl;
  }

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
    if (mainImageFile) {
      await supabase.storage
        .from(STORAGE_BUCKET)
        .remove([`${productId}/main-${mainImageFile.name}`]);
    }
    return { error: `Error al crear el producto: ${insertError.message}` };
  }

  // Subir imágenes de galería a Supabase Storage.
  // Nota: la tabla `image` tiene products_id UNIQUE, así que solo se registra
  // la primera imagen de galería en esa tabla. Las demás se suben a Storage.
  if (galleryFiles.length > 0) {
    const file = galleryFiles[0];
    const filePath = `${productId}/gallery-1-${file.name}`;
    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, file);
    if (!uploadError) {
      const { data: urlData } = supabase.storage
        .from(STORAGE_BUCKET)
        .getPublicUrl(filePath);

      await supabase.from("image").upsert({
        products_id: productId,
        image_url: urlData.publicUrl,
        display_order: 0,
      });
    }
  }

  revalidatePath("/admin/productos");
  return { success: true, product: insertedProduct };
}

/** Actualiza un producto existente */
export async function updateProduct(
  productId: string,
  formData: FormData,
) {
  const supabase = await createClient();

  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const categoryId = (formData.get("category_id") as string) || null;
  const price = formData.get("price") as string;
  const available = formData.get("available") === "true";
  const featured = formData.get("featured") === "true";
  const mainImageFile = formData.get("main_image") as File | null;
  const galleryFiles = formData.getAll("gallery_images") as File[];

  if (!name?.trim()) {
    return { error: "El nombre del producto es obligatorio." };
  }

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  // Subir nueva imagen principal si se proporcionó
  let mainImageUrl: string | null = null;
  if (mainImageFile) {
    const filePath = `${productId}/main-${mainImageFile.name}`;
    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, mainImageFile, { upsert: true });
    if (uploadError) {
      return {
        error: `Error al subir la imagen principal: ${uploadError.message}`,
      };
    }
    const { data: urlData } = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(filePath);
    mainImageUrl = urlData.publicUrl;
  }

  const productUpdate: Record<string, unknown> = {
    slug,
    name_prod: name.trim(),
    description_prod: description.trim() || null,
    category_id: categoryId,
    available,
    featured,
    price,
    category_prod: categoryId ? [categoryId] : null,
  };

  if (mainImageUrl) productUpdate.image = mainImageUrl;

  const { error: updateError } = await supabase
    .from("products")
    .update(productUpdate)
    .eq("product_id", productId);

  if (updateError) {
    if (mainImageFile) {
      await supabase.storage
        .from(STORAGE_BUCKET)
        .remove([`${productId}/main-${mainImageFile.name}`]);
    }
    return { error: `Error al actualizar el producto: ${updateError.message}` };
  }

  // Reemplazar galería (tabla `image` permite una por producto)
  await supabase.from("image").delete().eq("products_id", productId);

  if (galleryFiles.length > 0) {
    const file = galleryFiles[0];
    const filePath = `${productId}/gallery-1-${file.name}`;
    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, file);
    if (!uploadError) {
      const { data: urlData } = supabase.storage
        .from(STORAGE_BUCKET)
        .getPublicUrl(filePath);

      await supabase.from("image").insert({
        products_id: productId,
        image_url: urlData.publicUrl,
        display_order: 0,
      });
    }
  }

  revalidatePath("/admin/productos");
  return { success: true };
}

/** Elimina un producto y sus imágenes de Storage */
export async function deleteProduct(productId: string) {
  const supabase = await createClient();

  const { data: product } = await supabase
    .from("products")
    .select("image")
    .eq("product_id", productId)
    .single();

  const { data: gallery } = await supabase
    .from("image")
    .select("image_url")
    .eq("products_id", productId);

  const filesToDelete: string[] = [];
  if (product?.image) {
    filesToDelete.push(extractStoragePath(product.image));
  }
  if (gallery) {
    for (const img of gallery) {
      filesToDelete.push(extractStoragePath(img.image_url));
    }
  }

  if (filesToDelete.length) {
    await supabase.storage.from(STORAGE_BUCKET).remove(filesToDelete);
  }

  const { error } = await supabase
    .from("products")
    .delete()
    .eq("product_id", productId);

  if (error) {
    return { error: `Error al eliminar el producto: ${error.message}` };
  }

  revalidatePath("/admin/productos");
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
    const { data: gallery } = await supabase
      .from("image")
      .select("id, image_url, display_order")
      .eq("products_id", product.product_id)
      .order("display_order", { ascending: true });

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

function extractStoragePath(publicUrl: string): string {
  const match = publicUrl.match(/\/object\/public\/[^\/]+\/(.+)/);
  return match ? match[1] : publicUrl;
}
