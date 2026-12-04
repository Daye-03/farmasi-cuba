
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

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
              NUEVO STOCK · HASTA -25%
            </span>
          </div>

          {/* Título móvil */}
          <div className="absolute bottom-4 left-4 right-4 text-white sm:bottom-6 sm:left-6 lg:hidden">
            <h1 className="max-w-2xl font-heading text-3xl font-bold leading-tight text-balance sm:text-4xl">
              Tu belleza FARMASI en Cuba
            </h1>
          </div>
        </div>

        {/* Contenido de escritorio */}
        <div className="order-2 hidden flex-col justify-center p-8 lg:order-1 lg:flex lg:w-5/12 lg:p-10 xl:p-14">
          <span className="mb-6 inline-flex w-fit items-center gap-2 rounded-full bg-brand-yellow px-4 py-2 text-xs font-bold uppercase text-stone-900 shadow-sm">
            <Sparkles size={15} />
            NUEVO STOCK · HASTA -25%
          </span>

          <h1 className="font-heading text-4xl font-bold leading-tight text-foreground text-balance xl:text-5xl">
            Tu belleza FARMASI en Cuba
          </h1>

          <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground">
            Descubre tus productos favoritos de belleza y cuidado personal.
            Elige lo que necesitas y solicita tu pedido fácilmente por WhatsApp.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/catalogo"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-6 font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Explorar catálogo
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link
              href="/#como-pedir"
              className="inline-flex min-h-11 items-center rounded-full border border-border px-5 font-semibold text-foreground transition-colors hover:bg-muted"
            >
              Cómo pedir
            </Link>
          </div>
        </div>

        {/* Franja inferior móvil */}
        <div className="order-2 flex flex-col items-center gap-4 bg-surface p-5 sm:flex-row sm:justify-between sm:gap-6 sm:p-6 lg:hidden">
          <div className="min-w-0">
            <p className="font-heading text-base font-bold text-foreground sm:text-lg">
              Catálogo actualizado hoy
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Elige tus productos y envía tu pedido por WhatsApp
            </p>
          </div>

          <Link
            href="/catalogo"
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-primary px-6 font-semibold text-primary-foreground"
          >
            Ver catálogo
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>

      </div>
    </section>
  );
}
