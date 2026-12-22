"use client";

import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { AppImage as Image } from "@/components/app-image";
import { FarmasiLogo } from "@/components/logo-farmasi";
import { getWhatsAppUrl } from "@/lib/whatsapp";
import { useStoreSettings } from "@/modules/store/store-settings-provider";

export function SiteFooter() {
  const { storeName, whatsappNumber, instagramUrl, facebookUrl, deliveryInfo } =
    useStoreSettings();

  const socialLinks = [
    instagramUrl
      ? {
          label: "Instagram",
          href: instagramUrl,
          icon: "/logo/instagram.svg",
        }
      : null,
    facebookUrl
      ? {
          label: "Facebook",
          href: facebookUrl,
          icon: "/logo/facebook.svg",
        }
      : null,
  ].filter((link): link is NonNullable<typeof link> => link !== null);

  const whatsappUrl = getWhatsAppUrl(
    "Hola, estoy interesado/a en realizar un pedido FARMASI.",
    whatsappNumber,
  );

  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1fr] lg:gap-12">
          {/* Marca y redes sociales */}
          <div className="flex flex-col">
            <Link
              href="/"
              className="flex w-fit items-center gap-3"
              aria-label={`${storeName}, inicio`}
            >
              <FarmasiLogo width={40} height={40} />
              <span>
                <span className="block font-heading text-lg font-bold text-foreground">
                  {storeName}
                </span>
                <span className="block text-sm text-muted-foreground">
                  Belleza y cuidado personal
                </span>
              </span>
            </Link>

            {socialLinks.length > 0 && (
              <nav
                aria-label="Redes sociales"
                className="mt-4 flex flex-col gap-2 text-sm text-muted-foreground"
              >
                {socialLinks.map(({ label, href, icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-fit items-center gap-2 transition-colors hover:text-primary"
                  >
                    <Image
                      src={icon}
                      alt=""
                      width={16}
                      height={16}
                      unoptimized
                      className="size-4 shrink-0"
                    />
                    {label}
                  </a>
                ))}
              </nav>
            )}
          </div>

          {/* Navegación */}
          <div>
            <h2 className="font-heading text-xs font-bold uppercase tracking-[0.16em] text-foreground">
              Tienda
            </h2>
            <nav
              aria-label="Enlaces de la tienda"
              className="mt-3 flex flex-col gap-2 text-sm text-muted-foreground"
            >
              <Link
                href="/catalogo"
                className="w-fit transition-colors hover:text-primary"
              >
                Catálogo
              </Link>
              <Link
                href="/pedido"
                className="w-fit transition-colors hover:text-primary"
              >
                Mi pedido
              </Link>
              <Link
                href="/#como-pedir"
                className="w-fit transition-colors hover:text-primary"
              >
                Cómo pedir
              </Link>
            </nav>
          </div>

          {/* Contacto y entregas */}
          <div>
            <h2 className="font-heading text-xs font-bold uppercase tracking-[0.16em] text-foreground">
              Contacto
            </h2>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex w-fit items-center gap-2 text-sm font-semibold text-brand-whatsapp transition-opacity hover:opacity-80"
            >
              <MessageCircle size={17} aria-hidden="true" />
              {whatsappNumber ? `WhatsApp ${whatsappNumber}` : "Escríbenos por WhatsApp"}
            </a>

            {deliveryInfo && (
              <div className="mt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                  Entregas
                </h3>
                <p className="mt-1.5 max-w-sm whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                  {deliveryInfo}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-border pt-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {storeName}. Todos los derechos
            reservados.
          </p>
          <p>Hecho con cariño para Cuba</p>
        </div>
      </div>
    </footer>
  );
}
