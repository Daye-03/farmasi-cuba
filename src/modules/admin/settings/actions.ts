"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  MAX_IMAGE_FILE_BYTES,
  MAX_IMAGE_SIZE_LABEL,
} from "@/lib/image-upload";

const STORAGE_BUCKET = "product-images";
const MAIN_BANNER_ID = "00000000-0000-0000-0000-000000000001";
const DEFAULT_BANNER_IMAGE = "/images/banner.jpg";

export interface AdminStoreSettings {
  storeName: string;
  whatsappNumber: string;
  instagramUrl: string;
  facebookUrl: string;
  deliveryInfo: string;
}

export interface AdminBannerSettings {
  image: string;
  badge: string;
  title: string;
  description: string;
  primaryAction: string;
  primaryHref: string;
  secondaryAction: string;
  secondaryHref: string;
  visible: boolean;
}

export interface AdminSettingsInput {
  settings: AdminStoreSettings;
  banner: Omit<AdminBannerSettings, "image">;
}

export interface AdminSettingsData {
  settings: AdminStoreSettings;
  banner: AdminBannerSettings;
  error: string | null;
}

export type AdminSettingsResult =
  | { success: true; bannerImage: string }
  | { error: string };

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

const defaultSettings: AdminStoreSettings = {
  storeName: "Farmasi Cuba",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
  instagramUrl: "",
  facebookUrl: "",
  deliveryInfo: "",
};

const defaultBanner: AdminBannerSettings = {
  image: DEFAULT_BANNER_IMAGE,
  badge: "NUEVO STOCK · HASTA -25%",
  title: "Tu belleza FARMASI en Cuba",
  description:
    "Descubre tus productos favoritos de belleza y cuidado personal. Elige lo que necesitas y solicita tu pedido fácilmente por WhatsApp.",
  primaryAction: "Explorar catálogo",
  primaryHref: "/catalogo",
  secondaryAction: "",
  secondaryHref: "",
  visible: true,
};

export async function getAdminSettingsData(): Promise<AdminSettingsData> {
  const supabase = await createClient();

  const [settingsResult, bannerResult] = await Promise.all([
    supabase
      .from("store_settings")
      .select(
        "store_name, whatsapp_number, instagram_url, facebook_url, delivery_info",
      )
      .eq("id", 1)
      .maybeSingle(),
    supabase
      .from("banners")
      .select(
        "image_url, badge, title, description, primary_action, primary_href, secondary_action, secondary_href, visible",
      )
      .eq("id", MAIN_BANNER_ID)
      .maybeSingle(),
  ]);

  const error =
    settingsResult.error?.message ?? bannerResult.error?.message ?? null;

  if (error) {
    return {
      settings: defaultSettings,
      banner: defaultBanner,
      error,
    };
  }

  const settingsRow = settingsResult.data;
  const bannerRow = bannerResult.data;

  return {
    settings: {
      storeName: settingsRow?.store_name ?? defaultSettings.storeName,
      whatsappNumber:
        settingsRow?.whatsapp_number ?? defaultSettings.whatsappNumber,
      instagramUrl: settingsRow?.instagram_url ?? "",
      facebookUrl: settingsRow?.facebook_url ?? "",
      deliveryInfo: settingsRow?.delivery_info ?? "",
    },
    banner: {
      image: bannerRow?.image_url || defaultBanner.image,
      badge: bannerRow?.badge ?? defaultBanner.badge,
      title: bannerRow?.title ?? defaultBanner.title,
      description: bannerRow?.description ?? defaultBanner.description,
      primaryAction: bannerRow?.primary_action ?? defaultBanner.primaryAction,
      primaryHref: bannerRow?.primary_href ?? defaultBanner.primaryHref,
      secondaryAction: bannerRow?.secondary_action ?? "",
      secondaryHref: bannerRow?.secondary_href ?? "",
      visible: bannerRow?.visible ?? true,
    },
    error: null,
  };
}

function isValidOptionalUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;

  try {
    const url = new URL(trimmed);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function extractStoragePath(publicUrl: string): string | null {
  const match = publicUrl.match(/\/object\/public\/product-images\/(.+)/);
  return match?.[1] ?? null;
}

function getImageFileExtension(file: File): string {
  return file.name.match(/\.[a-zA-Z0-9]{1,10}$/)?.[0] ?? "";
}

async function uploadBannerImage(
  supabase: SupabaseServerClient,
  file: File,
): Promise<{ url: string; path: string } | { error: string }> {
  const path = `banners/${MAIN_BANNER_ID}/${crypto.randomUUID()}${getImageFileExtension(file)}`;
  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(path, file);

  if (uploadError) {
    return { error: `Error al subir la imagen del banner: ${uploadError.message}` };
  }

  const url = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path).data
    .publicUrl;
  return { url, path };
}

export async function saveAdminSettings(
  formData: FormData,
): Promise<AdminSettingsResult> {
  const payloadValue = formData.get("payload");
  let input: AdminSettingsInput | null = null;
  if (typeof payloadValue === "string") {
    try {
      input = JSON.parse(payloadValue) as AdminSettingsInput;
    } catch {
      input = null;
    }
  }

  if (!input?.settings || !input?.banner) {
    return { error: "No se recibieron los datos de configuración." };
  }

  const imageValue = formData.get("banner_image");
  const imageFile =
    imageValue instanceof File && imageValue.size > 0 ? imageValue : null;

  const settings = {
    storeName: input.settings.storeName.trim(),
    whatsappNumber: input.settings.whatsappNumber.trim(),
    instagramUrl: input.settings.instagramUrl.trim(),
    facebookUrl: input.settings.facebookUrl.trim(),
    deliveryInfo: input.settings.deliveryInfo.trim(),
  };
  const banner = {
    badge: input.banner.badge.trim(),
    title: input.banner.title.trim(),
    description: input.banner.description.trim(),
    primaryAction: input.banner.primaryAction.trim(),
    primaryHref: input.banner.primaryHref.trim(),
    secondaryAction: input.banner.secondaryAction.trim(),
    secondaryHref: input.banner.secondaryHref.trim(),
    visible: Boolean(input.banner.visible),
  };

  if (!settings.storeName) {
    return { error: "El nombre de la tienda es obligatorio." };
  }
  if (!settings.whatsappNumber) {
    return { error: "El WhatsApp de contacto es obligatorio." };
  }
  if (!isValidOptionalUrl(settings.instagramUrl)) {
    return { error: "El enlace de Instagram no es una URL válida." };
  }
  if (!isValidOptionalUrl(settings.facebookUrl)) {
    return { error: "El enlace de Facebook no es una URL válida." };
  }
  if (!banner.title) {
    return { error: "El título del banner es obligatorio." };
  }
  if (!banner.description) {
    return { error: "La descripción del banner es obligatoria." };
  }
  if (!banner.primaryAction || !banner.primaryHref) {
    return {
      error: "Completa el texto y el enlace del botón principal del banner.",
    };
  }
  if (Boolean(banner.secondaryAction) !== Boolean(banner.secondaryHref)) {
    return {
      error:
        "Completa el texto y el enlace del botón secundario, o deja ambos vacíos.",
    };
  }

  const selectedFile = imageFile;
  if (selectedFile) {
    if (
      !selectedFile.type.startsWith("image/") ||
      selectedFile.size > MAX_IMAGE_FILE_BYTES
    ) {
      return {
        error: `La imagen del banner debe ser válida y no superar ${MAX_IMAGE_SIZE_LABEL}.`,
      };
    }
  }

  const supabase = await createClient();

  const { data: existingBanner, error: existingError } = await supabase
    .from("banners")
    .select("image_url")
    .eq("id", MAIN_BANNER_ID)
    .maybeSingle();

  if (existingError) {
    return {
      error: `Error al consultar el banner actual: ${existingError.message}`,
    };
  }

  let uploadedPath: string | null = null;
  let newImageUrl: string | null = null;

  if (selectedFile) {
    const uploaded = await uploadBannerImage(supabase, selectedFile);
    if ("error" in uploaded) return { error: uploaded.error };
    uploadedPath = uploaded.path;
    newImageUrl = uploaded.url;
  }

  const { error: settingsError } = await supabase
    .from("store_settings")
    .upsert(
      {
        id: 1,
        store_name: settings.storeName,
        whatsapp_number: settings.whatsappNumber,
        instagram_url: settings.instagramUrl || null,
        facebook_url: settings.facebookUrl || null,
        delivery_info: settings.deliveryInfo || null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );

  if (settingsError) {
    if (uploadedPath) {
      await supabase.storage.from(STORAGE_BUCKET).remove([uploadedPath]);
    }
    return {
      error: `Error al guardar la información del negocio: ${settingsError.message}`,
    };
  }

  const { error: bannerError } = await supabase.from("banners").upsert(
    {
      id: MAIN_BANNER_ID,
      badge: banner.badge || null,
      title: banner.title,
      description: banner.description,
      image_url:
        newImageUrl ?? existingBanner?.image_url ?? DEFAULT_BANNER_IMAGE,
      primary_action: banner.primaryAction,
      primary_href: banner.primaryHref,
      secondary_action: banner.secondaryAction || null,
      secondary_href: banner.secondaryHref || null,
      visible: banner.visible,
      display_order: 0,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" },
  );

  if (bannerError) {
    if (uploadedPath) {
      await supabase.storage.from(STORAGE_BUCKET).remove([uploadedPath]);
    }
    return {
      error: `Error al guardar el banner: ${bannerError.message}`,
    };
  }

  if (newImageUrl && existingBanner?.image_url) {
    const previousPath = extractStoragePath(existingBanner.image_url);
    if (previousPath && previousPath !== uploadedPath) {
      await supabase.storage.from(STORAGE_BUCKET).remove([previousPath]);
    }
  }

  revalidatePath("/admin/configuracion");
  revalidatePath("/");
  return {
    success: true,
    bannerImage: newImageUrl ?? existingBanner?.image_url ?? DEFAULT_BANNER_IMAGE,
  };
}
