
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";

const heroBadge = "NUEVO STOCK · HASTA -25%";
const heroTitle = "Tu belleza FARMASI en Cuba";
const heroDescription =
  "Descubre tus productos favoritos de belleza y cuidado personal. Elige lo que necesitas y solicita tu pedido fácilmente por WhatsApp.";
const primaryAction = "Explorar catálogo";

export function HeroSection() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
      <div className="relative flex min-h-[420px] flex-col overflow-hidden rounded-3xl bg-surface shadow-md sm:min-h-[480px] lg:min-h-[520px] lg:flex-row">

        {/* Imagen principal */}
        <div className="relative order-1 min-h-[320px] flex-1 overflow-hidden lg:order-2 lg:min-h-[520px] lg:w-7/12 lg:flex-none">
          <Image
            src="/images/banner.jpg"
            alt="Productos FARMASI"
            fill
            priority
            sizes="(max-width: 1023px) 100vw, 58vw"
            className="object-cover"
          />

          {/* Degradado solo en móvil */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent lg:hidden" />

          {/* Etiqueta promocional móvil */}
          <div className="absolute left-3 top-3 lg:hidden">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-yellow px-4 py-2 text-xs font-bold uppercase text-stone-900 shadow-sm">
              <Sparkles size={15} />
              {heroBadge}
            </span>
          </div>

          {/* Título móvil */}
          <div className="absolute bottom-4 left-4 right-4 text-white sm:bottom-6 sm:left-6 lg:hidden">
            <h1 className="max-w-2xl font-heading text-3xl font-bold leading-tight text-balance sm:text-4xl">
              {heroTitle}
            </h1>
          </div>
        </div>

        {/* Contenido de escritorio */}
        <div className="order-2 hidden flex-col justify-center p-8 lg:order-1 lg:flex lg:w-5/12 lg:p-10 xl:p-14">
          <span className="mb-6 inline-flex w-fit items-center gap-2 rounded-full bg-brand-yellow px-4 py-2 text-xs font-bold uppercase text-stone-900 shadow-sm">
            <Sparkles size={15} />
            {heroBadge}
          </span>

          <h1 className="font-heading text-4xl font-bold leading-tight text-foreground text-balance xl:text-5xl">
            {heroTitle}
          </h1>

          <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground">
            {heroDescription}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button
              nativeButton={false}
              render={<Link href="/catalogo" />}
              className="min-h-11 rounded-full px-6"
            >
              {primaryAction}
              <ArrowRight size={18} aria-hidden="true" />
            </Button>
            {/* <Button
              nativeButton={false}
              render={<Link href="/#como-pedir" />}
              variant="outline"
              className="min-h-11 rounded-full px-5"
            >
              Cómo pedir
            </Button> */}
          </div>
        </div>

        {/* Franja inferior móvil */}
        <div className="order-2 flex flex-col items-center gap-4 bg-surface p-5 sm:flex-row sm:justify-between sm:gap-6 sm:p-6 lg:hidden">
          <div className="min-w-0">
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              {heroDescription}
            </p>
          </div>

          <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row">
            <Link
              href="/catalogo"
              className={buttonVariants({
                className: "h-11 w-full rounded-full px-6 sm:w-auto",
              })}
            >
              {primaryAction}
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>

      </div>
    </section>
  );
}
