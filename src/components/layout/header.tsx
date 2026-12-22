"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, ShoppingBag } from "lucide-react";
import { FarmasiLogo } from "@/components/logo-farmasi";
import { Button } from "@/components/ui/button";
import { useCart } from "@/modules/cart/cart-provider";
import { Input } from "@/components/ui/input";

export function Header() {
  const { itemCount } = useCart();
  const router = useRouter();
  const [query, setQuery] = useState("");

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const term = query.trim();
    router.push(term ? `/catalogo?q=${encodeURIComponent(term)}` : "/catalogo");
  }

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

          <Button
            nativeButton={false}
            render={<Link href="/pedido" />}
            aria-label={`Ver pedido, ${itemCount} productos`}
            className="h-10 shrink-0 gap-2 rounded-full px-4 lg:hidden"
          >
            <ShoppingBag size={17} aria-hidden="true" />
            <span>Pedido</span>
            <span className="rounded-full bg-brand-yellow px-2 py-0.5 text-xs font-bold text-stone-900">
              {itemCount}
            </span>
          </Button>
        </div>

        <form
          action="/catalogo"
          method="GET"
          role="search"
          onSubmit={handleSearch}
          className="flex w-full min-w-0 items-center gap-2 rounded-full border border-border bg-card px-3 py-1 shadow-sm transition-shadow focus-within:ring-2 focus-within:ring-primary/20 lg:max-w-xl"
        >
          <Search
            size={18}
            className="shrink-0 text-primary"
            aria-hidden="true"
          />
          <Input
            type="search"
            name="q"
            aria-label="Buscar productos FARMASI"
            placeholder="Busca labial, base VFX, Dr. C. Tuna..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-10 min-w-0 flex-1 border-0 bg-transparent py-2 text-sm shadow-none outline-none placeholder:text-muted-foreground focus-visible:border-0 focus-visible:ring-0"
          />
          <Button
            type="submit"
            variant="secondary"
            size="sm"
            className="shrink-0 rounded-full px-4 text-xs font-bold"
          >
            Buscar
          </Button>
        </form>

        <nav className="hidden items-center gap-6 lg:flex">
          <Link
            href="/catalogo"
            className="text-sm font-semibold text-foreground transition-colors hover:text-primary"
          >
            Catálogo
          </Link>
          <Button
            type="button"
            nativeButton={false}
            render={<Link href="/pedido" />}
            aria-label={`Ver pedido, ${itemCount} productos`}
            className="h-10 gap-2 rounded-full px-4"
          >
            <ShoppingBag size={17} aria-hidden="true" />
            Mi pedido
            <span className="rounded-full bg-brand-yellow px-2 py-0.5 text-xs font-bold text-stone-900">
              {itemCount}
            </span>
          </Button>
        </nav>
      </div>
    </header>
  );
}
