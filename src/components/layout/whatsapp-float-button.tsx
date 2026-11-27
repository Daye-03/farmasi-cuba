
import { MessageCircle } from "lucide-react";

export function WhatsAppFloatButton() {
  // Sustituir por el número real, incluyendo el código del país.
  const whatsappNumber = "535XXXXXXXX";

  const message = encodeURIComponent(
    "Hola, estoy interesado/a en realizar un pedido FARMASI."
  );

  return (
        <a
        href={`https://wa.me/${whatsappNumber}?text=${message}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contactar por WhatsApp"
        className="group fixed bottom-5 right-5 z-50 flex size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform duration-300 hover:scale-110 hover:bg-[#20BD5A]"
        >
        <MessageCircle size={28} strokeWidth={2.2} />

        <span className="pointer-events-none absolute right-full mr-3 whitespace-nowrap rounded-lg bg-stone-900 px-3 py-2 text-sm font-medium text-white opacity-0 shadow-md transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 translate-x-2">
            WhatsApp
        </span>
        </a>
  );
}
