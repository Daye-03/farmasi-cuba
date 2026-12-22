"use client";

import { MessageCircle } from "lucide-react";
import { getWhatsAppUrl } from "@/lib/whatsapp";
import { useStoreSettings } from "@/modules/store/store-settings-provider";
import { Button } from "@/components/ui/button";

export function WhatsAppFloatButton() {
  const { whatsappNumber } = useStoreSettings();
  const message = "Hola, estoy interesado/a en realizar un pedido FARMASI.";

  return (
    <Button
      nativeButton={false}
      render={
        <a
          href={getWhatsAppUrl(message, whatsappNumber)}
          target="_blank"
          rel="noopener noreferrer"
        />
      }
      aria-label="Contactar por WhatsApp"
      size="icon-lg"
      className="group fixed bottom-5 right-5 z-50 hidden size-14 rounded-full bg-brand-whatsapp text-white shadow-lg hover:scale-110 hover:bg-brand-whatsapp/90 sm:flex"
    >
      <MessageCircle size={28} strokeWidth={2.2} aria-hidden="true" />
      <span className="pointer-events-none absolute right-full mr-3 translate-x-2 whitespace-nowrap rounded-lg bg-stone-900 px-3 py-2 text-sm font-medium text-white opacity-0 shadow-md transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100">
        WhatsApp
      </span>
    </Button>
  );
}
