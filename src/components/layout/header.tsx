"use client";

import Link from "next/link";
import { Search, ShoppingBag } from "lucide-react";
import { FarmasiLogo } from "@/components/logo-farmasi";
import { useCart } from "@/modules/cart/cart-provider";

export function Header() {
  const { itemCount } = useCart();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/70 bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            aria-label="Ir al inicio de Farmasi Cuba"
            className="flex min-w-0 items-center gap-2"
          >
            <FarmasiLogo width={40} height={40} className="shrink-0" />
            <span className="flex flex-col leading-tight">
              <span className="font-heading text-lg font-bold tracking-tight">
                Farmasi Cuba
              </span>
              <span className="text-xs text-muted-foreground">
                Belleza original para ti
              </span>
            </span>
          </Link>

          <Link
            href="/pedido"
            aria-label={`Ver pedido, ${itemCount} productos`}
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 lg:hidden"
          >
            <ShoppingBag size={17} aria-hidden="true" />
            <span>Pedido</span>
            <span className="rounded-full bg-brand-yellow px-2 py-0.5 text-xs font-bold text-stone-900">
              {itemCount}
            </span>
          </Link>
        </div>

        <form
          action="/catalogo"
          method="GET"
          role="search"
          className="flex w-full min-w-0 items-center gap-2 rounded-full border border-border bg-card px-3 py-1 shadow-sm transition-shadow focus-within:ring-2 focus-within:ring-primary/20 lg:max-w-xl"
        >
          <Search
            size={18}
            className="shrink-0 text-primary"
            aria-hidden="true"
          />
          <input
            type="search"
            name="q"
            aria-label="Buscar productos FARMASI"
            placeholder="Busca labial, base VFX, Dr. C. Tuna..."
            className="min-w-0 flex-1 border-0 bg-transparent py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-0"
          />
          <button
            type="submit"
            className="shrink-0 rounded-full bg-surface-soft px-4 py-2 text-xs font-bold text-brand-primary transition-colors hover:bg-primary hover:text-white"
          >
            Buscar
          </button>
        </form>

        <nav className="hidden items-center gap-6 lg:flex">
          <Link
            href="/catalogo"
            className="text-sm font-semibold text-foreground transition-colors hover:text-primary"
          >
            Catálogo
          </Link>
          <Link
            href="/#como-pedir"
            className="text-sm font-semibold text-foreground transition-colors hover:text-primary"
          >
            Cómo pedir
          </Link>
          <Link
            href="/pedido"
            aria-label={`Ver pedido, ${itemCount} productos`}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <ShoppingBag size={17} aria-hidden="true" />
            Mi pedido
            <span className="rounded-full bg-brand-yellow px-2 py-0.5 text-xs font-bold text-stone-900">
              {itemCount}
            </span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
