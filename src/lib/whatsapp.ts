export function getWhatsAppUrl(message: string, phoneNumber?: string) {
  const source = phoneNumber ?? process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;
  const digits = source?.replace(/\D/g, "");
  const recipient = digits ? `wa.me/${digits}` : "wa.me";

  return `https://${recipient}?text=${encodeURIComponent(message)}`;
}
