import { createClient } from "@/lib/supabase/server";
import {
  defaultPublicStoreSettings,
  type PublicStoreSettings,
} from "@/lib/store-settings-shared";

export async function getPublicStoreSettings(): Promise<PublicStoreSettings> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("store_settings")
      .select(
        "store_name, whatsapp_number, instagram_url, facebook_url, delivery_info",
      )
      .eq("id", 1)
      .maybeSingle();

    if (error || !data) return defaultPublicStoreSettings;

    return {
      storeName: data.store_name || defaultPublicStoreSettings.storeName,
      whatsappNumber:
        data.whatsapp_number || defaultPublicStoreSettings.whatsappNumber,
      instagramUrl: data.instagram_url ?? "",
      facebookUrl: data.facebook_url ?? "",
      deliveryInfo: data.delivery_info ?? "",
    };
  } catch {
    return defaultPublicStoreSettings;
  }
}
