import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

const MAIN_BANNER_ID = "00000000-0000-0000-0000-000000000001";
const DEFAULT_BANNER_IMAGE = "/images/banner.jpg";

interface HeroBanner {
  badge: string;
  title: string;
  description: string;
  image: string;
  primaryAction: string;
  primaryHref: string;
  secondaryAction: string;
  secondaryHref: string;
}

const fallbackBanner: HeroBanner = {
  badge: "NUEVO STOCK · HASTA -25%",
  title: "Tu belleza FARMASI en Cuba",
  description:
    "Descubre tus productos favoritos de belleza y cuidado personal. Elige lo que necesitas y solicita tu pedido fácilmente por WhatsApp.",
  image: DEFAULT_BANNER_IMAGE,
  primaryAction: "Explorar catálogo",
  primaryHref: "/catalogo",
  secondaryAction: "",
  secondaryHref: "",
};

async function getHeroBanner(): Promise<HeroBanner | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("banners")
      .select(
        "badge, title, description, image_url, primary_action, primary_href, secondary_action, secondary_href, visible",
      )
      .eq("id", MAIN_BANNER_ID)
      .maybeSingle();

    if (error || !data) return fallbackBanner;
    if (!data.visible) return null;

    return {
      badge: data.badge ?? "",
      title: data.title || fallbackBanner.title,
      description: data.description || fallbackBanner.description,
      image: data.image_url || fallbackBanner.image,
      primaryAction: data.primary_action || fallbackBanner.primaryAction,
      primaryHref: data.primary_href || fallbackBanner.primaryHref,
      secondaryAction: data.secondary_action ?? "",
      secondaryHref: data.secondary_href ?? "",
    };
  } catch {
    return fallbackBanner;
  }
}

export async function HeroSection() {
  const banner = await getHeroBanner();
  if (!banner) return null;

  const hasSecondary =
    Boolean(banner.secondaryAction) && Boolean(banner.secondaryHref);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
      <div className="relative flex min-h-[420px] flex-col overflow-hidden rounded-3xl bg-surface shadow-md sm:min-h-[480px] lg:min-h-[520px] lg:flex-row">
        {/* Imagen principal */}
        <div className="relative order-1 min-h-[320px] flex-1 overflow-hidden lg:order-2 lg:min-h-[520px] lg:w-7/12 lg:flex-none">
          <Image
            src={banner.image}
            alt={banner.title}
            fill
            priority
            sizes="(max-width: 1023px) 100vw, 58vw"
            className="object-cover"
          />

          {/* Degradado solo en móvil */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent lg:hidden" />

          {/* Etiqueta promocional móvil */}
          {banner.badge && (
            <div className="absolute left-3 top-3 lg:hidden">
              <span className="inline-flex items-center gap-2 rounded-full bg-brand-yellow px-4 py-2 text-xs font-bold uppercase text-stone-900 shadow-sm">
                <Sparkles size={15} />
                {banner.badge}
              </span>
            </div>
          )}

          {/* Título móvil */}
          <div className="absolute bottom-4 left-4 right-4 text-white sm:bottom-6 sm:left-6 lg:hidden">
            <h1 className="max-w-2xl font-heading text-3xl font-bold leading-tight text-balance sm:text-4xl">
              {banner.title}
            </h1>
          </div>
        </div>

        {/* Contenido de escritorio */}
        <div className="order-2 hidden flex-col justify-center p-8 lg:order-1 lg:flex lg:w-5/12 lg:p-10 xl:p-14">
          {banner.badge && (
            <span className="mb-6 inline-flex w-fit items-center gap-2 rounded-full bg-brand-yellow px-4 py-2 text-xs font-bold uppercase text-stone-900 shadow-sm">
              <Sparkles size={15} />
              {banner.badge}
            </span>
          )}

          <h1 className="font-heading text-4xl font-bold leading-tight text-foreground text-balance xl:text-5xl">
            {banner.title}
          </h1>

          <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground">
            {banner.description}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button
              nativeButton={false}
              render={<Link href={banner.primaryHref} />}
              className="min-h-11 rounded-full px-6"
            >
              {banner.primaryAction}
              <ArrowRight size={18} aria-hidden="true" />
            </Button>
            {hasSecondary && (
              <Button
                nativeButton={false}
                variant="outline"
                render={<Link href={banner.secondaryHref} />}
                className="min-h-11 rounded-full px-6"
              >
                {banner.secondaryAction}
              </Button>
            )}
          </div>
        </div>

        {/* Franja inferior móvil */}
        <div className="order-2 flex flex-col items-center gap-4 bg-surface p-5 sm:flex-row sm:justify-between sm:gap-6 sm:p-6 lg:hidden">
          <div className="min-w-0">
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              {banner.description}
            </p>
          </div>

          <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row">
            <Button
              nativeButton={false}
              render={<Link href={banner.primaryHref} />}
              className="min-h-11 rounded-full px-6"
            >
              {banner.primaryAction}
              <ArrowRight size={18} aria-hidden="true" />
            </Button>
            {hasSecondary && (
              <Button
                nativeButton={false}
                variant="outline"
                render={<Link href={banner.secondaryHref} />}
                className="min-h-11 rounded-full px-6"
              >
                {banner.secondaryAction}
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
