"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  MAX_IMAGE_FILE_BYTES,
  MAX_IMAGE_SIZE_LABEL,
} from "@/lib/image-upload";

const STORAGE_BUCKET = "product-images";

export type AdminOfferType = "combo" | "individual";

export interface AdminOffer {
  id: string;
  name: string;
  description: string;
  type: AdminOfferType;
  discount: number;
  productIds: string[];
  image: string;
  active: boolean;
}

export interface AdminOfferProduct {
  product_id: string;
  name_prod: string;
  category_id: string | null;
  image: string | null;
  price: number;
  available: boolean;
}

export interface AdminOfferCategory {
  id: string;
  name: string;
}

export interface AdminOfferInput {
  name: string;
  type: AdminOfferType;
  discount: number;
  productIds: string[];
}

export type AdminOfferResult = { success: true } | { error: string };

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

export async function getAdminOffersScreenData(): Promise<{
  offers: AdminOffer[];
  products: AdminOfferProduct[];
  categories: AdminOfferCategory[];
  error: string | null;
}> {
  const supabase = await createClient();

  const [offersResult, productsResult, categoriesResult] = await Promise.all([
    supabase
      .from("offers")
      .select(
        "id, name, description, type, discount_type, discount_value, active, image, offer_products(product_id)",
      )
      .order("created_at", { ascending: false }),
    supabase
      .from("products")
      .select(
        "product_id, name_prod, category_id, image, price, available",
      )
      .order("display_order", { ascending: true }),
    supabase
      .from("categories")
      .select("id, name")
      .eq("active", true)
      .order("display_order", { ascending: true }),
  ]);

  const error =
    offersResult.error?.message ??
    productsResult.error?.message ??
    categoriesResult.error?.message ??
    null;

  if (error) {
    return { offers: [], products: [], categories: [], error };
  }

  const offers: AdminOffer[] = (offersResult.data ?? []).map((offer) => ({
    id: offer.id,
    name: offer.name,
    description: offer.description ?? "",
    type: (offer.type === "bundle" ? "combo" : "individual") as AdminOfferType,
    discount: Number(offer.discount_value),
    productIds: (offer.offer_products ?? []).map((item) => item.product_id),
    image: offer.image ?? "",
    active: offer.active,
  }));

  const products: AdminOfferProduct[] = (productsResult.data ?? []).map(
    (product) => ({
      product_id: product.product_id,
      name_prod: product.name_prod ?? "",
      category_id: product.category_id,
      image: product.image,
      price: Number(product.price) || 0,
      available: product.available ?? false,
    }),
  );

  return {
    offers,
    products,
    categories: (categoriesResult.data ?? []).map((category) => ({
      id: category.id,
      name: category.name,
    })),
    error: null,
  };
}

async function validateOfferInput(
  supabase: SupabaseServerClient,
  input: AdminOfferInput,
): Promise<
  | { error: string }
  | {
      name: string;
      description: string;
      type: "bundle" | "product";
      discount: number;
      productIds: string[];
    }
> {
  const name = input.name.trim();
  if (!name) {
    return { error: "El nombre de la oferta es obligatorio." };
  }

  const discount = Number(input.discount);
  if (!Number.isFinite(discount) || discount <= 0 || discount > 100) {
    return { error: "El descuento debe estar entre 1% y 100%." };
  }

  const productIds = Array.from(
    new Set(
      input.productIds.filter(
        (productId) =>
          typeof productId === "string" && productId.trim().length > 0,
      ),
    ),
  );

  if (input.type === "combo" && productIds.length < 2) {
    return { error: "Selecciona al menos dos productos para el combo." };
  }
  if (input.type === "individual" && productIds.length !== 1) {
    return {
      error: "Selecciona un solo producto para el descuento individual.",
    };
  }

  const { data: products, error: productsError } = await supabase
    .from("products")
    .select("product_id, name_prod")
    .in("product_id", productIds);

  if (productsError) {
    return {
      error: `Error al verificar los productos: ${productsError.message}`,
    };
  }
  if ((products ?? []).length !== productIds.length) {
    return { error: "Uno o más productos seleccionados no existen." };
  }

  const productNames = new Map(
    (products ?? []).map((product) => [
      product.product_id,
      product.name_prod ?? "",
    ]),
  );
  const orderedNames = productIds.map(
    (productId) => productNames.get(productId) ?? "",
  );

  return {
    name,
    description:
      input.type === "combo"
        ? orderedNames.join(" + ")
        : (orderedNames[0] ?? ""),
    type: input.type === "combo" ? "bundle" : "product",
    discount,
    productIds,
  };
}

function revalidateOffers() {
  revalidatePath("/admin/ofertas");
  revalidatePath("/");
  revalidatePath("/catalogo");
}

function extractStoragePath(publicUrl: string): string | null {
  const match = publicUrl.match(/\/object\/public\/product-images\/(.+)/);
  return match?.[1] ?? null;
}

function validateOfferImage(file: File | null | undefined): string | null {
  if (!file) return null;
  if (!file.type.startsWith("image/") || file.size > MAX_IMAGE_FILE_BYTES) {
    return `La imagen debe ser válida y no superar ${MAX_IMAGE_SIZE_LABEL}.`;
  }
  return null;
}

async function uploadOfferImage(
  supabase: SupabaseServerClient,
  offerId: string,
  file: File,
): Promise<{ url: string; path: string } | { error: string }> {
  const extension = file.name.match(/\.[a-zA-Z0-9]+$/)?.[0] ?? "";
  const path = `offers/${offerId}/${crypto.randomUUID()}${extension}`;
  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(path, file);

  if (uploadError) {
    return { error: `Error al subir la imagen: ${uploadError.message}` };
  }

  const url = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path).data
    .publicUrl;
  return { url, path };
}

export async function createAdminOffer(
  input: AdminOfferInput,
  imageFile: File | null = null,
): Promise<AdminOfferResult> {
  const supabase = await createClient();
  const prepared = await validateOfferInput(supabase, input);
  if ("error" in prepared) return { error: prepared.error };

  const selectedFile =
    imageFile instanceof File && imageFile.size > 0 ? imageFile : null;
  const imageError = validateOfferImage(selectedFile);
  if (imageError) return { error: imageError };

  const offerId = crypto.randomUUID();
  let uploadedPath: string | null = null;
  let imageUrl: string | null = null;

  if (selectedFile) {
    const uploaded = await uploadOfferImage(supabase, offerId, selectedFile);
    if ("error" in uploaded) return { error: uploaded.error };
    uploadedPath = uploaded.path;
    imageUrl = uploaded.url;
  }

  const { error: offerError } = await supabase.from("offers").insert({
    id: offerId,
    name: prepared.name,
    description: prepared.description,
    type: prepared.type,
    discount_type: "percent",
    discount_value: prepared.discount,
    image: imageUrl,
    active: true,
  });

  if (offerError) {
    if (uploadedPath) {
      await supabase.storage.from(STORAGE_BUCKET).remove([uploadedPath]);
    }
    return { error: `Error al crear la oferta: ${offerError.message}` };
  }

  const { error: productsError } = await supabase
    .from("offer_products")
    .insert(
      prepared.productIds.map((productId) => ({
        offer_id: offerId,
        product_id: productId,
      })),
    );

  if (productsError) {
    await supabase.from("offers").delete().eq("id", offerId);
    if (uploadedPath) {
      await supabase.storage.from(STORAGE_BUCKET).remove([uploadedPath]);
    }
    return {
      error: `Error al asociar los productos: ${productsError.message}`,
    };
  }

  revalidateOffers();
  return { success: true };
}

export async function updateAdminOffer(
  offerId: string,
  input: AdminOfferInput,
  imageFile: File | null = null,
): Promise<AdminOfferResult> {
  const supabase = await createClient();
  const prepared = await validateOfferInput(supabase, input);
  if ("error" in prepared) return { error: prepared.error };

  const selectedFile =
    imageFile instanceof File && imageFile.size > 0 ? imageFile : null;
  const imageError = validateOfferImage(selectedFile);
  if (imageError) return { error: imageError };

  const { data: existingOffer, error: existingError } = await supabase
    .from("offers")
    .select("id, image, offer_products(product_id)")
    .eq("id", offerId)
    .maybeSingle();

  if (existingError) {
    return { error: `Error al buscar la oferta: ${existingError.message}` };
  }
  if (!existingOffer) {
    return { error: "La oferta que intentas editar no existe." };
  }

  const previousProductIds = (existingOffer.offer_products ?? []).map(
    (item) => item.product_id,
  );

  let uploadedPath: string | null = null;
  let newImageUrl: string | null = null;

  if (selectedFile) {
    const uploaded = await uploadOfferImage(supabase, offerId, selectedFile);
    if ("error" in uploaded) return { error: uploaded.error };
    uploadedPath = uploaded.path;
    newImageUrl = uploaded.url;
  }

  const { error: updateError } = await supabase
    .from("offers")
    .update({
      name: prepared.name,
      description: prepared.description,
      type: prepared.type,
      discount_type: "percent",
      discount_value: prepared.discount,
      ...(newImageUrl ? { image: newImageUrl } : {}),
      updated_at: new Date().toISOString(),
    })
    .eq("id", offerId);

  if (updateError) {
    if (uploadedPath) {
      await supabase.storage.from(STORAGE_BUCKET).remove([uploadedPath]);
    }
    return { error: `Error al actualizar la oferta: ${updateError.message}` };
  }

  const { error: deleteProductsError } = await supabase
    .from("offer_products")
    .delete()
    .eq("offer_id", offerId);

  if (deleteProductsError) {
    return {
      error: `Error al actualizar los productos: ${deleteProductsError.message}`,
    };
  }

  const { error: insertProductsError } = await supabase
    .from("offer_products")
    .insert(
      prepared.productIds.map((productId) => ({
        offer_id: offerId,
        product_id: productId,
      })),
    );

  if (insertProductsError) {
    if (previousProductIds.length > 0) {
      await supabase.from("offer_products").insert(
        previousProductIds.map((productId) => ({
          offer_id: offerId,
          product_id: productId,
        })),
      );
    }
    return {
      error: `Error al actualizar los productos: ${insertProductsError.message}`,
    };
  }

  if (newImageUrl && existingOffer.image) {
    const previousPath = extractStoragePath(existingOffer.image);
    if (previousPath && previousPath !== uploadedPath) {
      await supabase.storage.from(STORAGE_BUCKET).remove([previousPath]);
    }
  }

  revalidateOffers();
  return { success: true };
}

export async function toggleAdminOffer(
  offerId: string,
  active: boolean,
): Promise<AdminOfferResult> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("offers")
    .update({ active, updated_at: new Date().toISOString() })
    .eq("id", offerId);

  if (error) {
    return { error: `Error al actualizar la oferta: ${error.message}` };
  }

  revalidateOffers();
  return { success: true };
}

export async function setProductOfferDiscount(
  productId: string,
  discount: number,
): Promise<AdminOfferResult> {
  const supabase = await createClient();

  const { data: product, error: productError } = await supabase
    .from("products")
    .select("product_id, name_prod")
    .eq("product_id", productId)
    .maybeSingle();

  if (productError) {
    return { error: `Error al buscar el producto: ${productError.message}` };
  }
  if (!product) {
    return { error: "El producto seleccionado no existe." };
  }

  const { data: existingOffers, error: offersError } = await supabase
    .from("offers")
    .select("id, offer_products!inner(product_id)")
    .eq("type", "product")
    .eq("offer_products.product_id", productId);

  if (offersError) {
    return {
      error: `Error al buscar el descuento del producto: ${offersError.message}`,
    };
  }

  const individualOffers = existingOffers ?? [];

  if (!Number.isFinite(discount) || discount <= 0) {
    if (individualOffers.length > 0) {
      const { error: deleteError } = await supabase
        .from("offers")
        .delete()
        .in(
          "id",
          individualOffers.map((offer) => offer.id),
        );
      if (deleteError) {
        return {
          error: `Error al quitar el descuento: ${deleteError.message}`,
        };
      }
    }
    revalidateOffers();
    return { success: true };
  }

  if (discount > 100) {
    return { error: "El descuento debe estar entre 1% y 100%." };
  }

  if (individualOffers.length > 0) {
    const [primaryOffer, ...duplicateOffers] = individualOffers;
    const { error: updateError } = await supabase
      .from("offers")
      .update({
        discount_type: "percent",
        discount_value: discount,
        active: true,
        updated_at: new Date().toISOString(),
      })
      .eq("id", primaryOffer.id);

    if (updateError) {
      return {
        error: `Error al actualizar el descuento: ${updateError.message}`,
      };
    }

    if (duplicateOffers.length > 0) {
      await supabase
        .from("offers")
        .delete()
        .in(
          "id",
          duplicateOffers.map((offer) => offer.id),
        );
    }

    revalidateOffers();
    return { success: true };
  }

  const productName = product.name_prod ?? "Producto";
  const { data: insertedOffer, error: offerError } = await supabase
    .from("offers")
    .insert({
      name: `${productName} -${discount}%`,
      description: productName,
      type: "product",
      discount_type: "percent",
      discount_value: discount,
      active: true,
    })
    .select("id")
    .single();

  if (offerError) {
    return {
      error: `Error al crear el descuento: ${offerError.message}`,
    };
  }

  const { error: linkError } = await supabase
    .from("offer_products")
    .insert({ offer_id: insertedOffer.id, product_id: productId });

  if (linkError) {
    await supabase.from("offers").delete().eq("id", insertedOffer.id);
    return {
      error: `Error al asociar el descuento: ${linkError.message}`,
    };
  }

  revalidateOffers();
  return { success: true };
}
