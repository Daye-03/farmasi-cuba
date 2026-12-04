export function getWhatsAppUrl(message: string) {
  const phoneNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(
    /\D/g,
    "",
  );
  const recipient = phoneNumber ? `wa.me/${phoneNumber}` : "wa.me";

  return `https://${recipient}?text=${encodeURIComponent(message)}`;
}
