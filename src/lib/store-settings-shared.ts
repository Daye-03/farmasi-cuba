export interface PublicStoreSettings {
  storeName: string;
  whatsappNumber: string;
  instagramUrl: string;
  facebookUrl: string;
  deliveryInfo: string;
}

export const defaultPublicStoreSettings: PublicStoreSettings = {
  storeName: "Farmasi Cuba",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
  instagramUrl: "",
  facebookUrl: "",
  deliveryInfo: "",
};
