
import Link from "next/link";
import { Search, ShoppingBag, Truck } from "lucide-react";
import { FarmasiLogo } from "../logo-farmasi";
import { Button } from "../ui/button";
// import { FarmasiLogo } from "@/components/ui/farmasi-logo";

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full bg-background/95 shadow-sm backdrop-blur-sm">
      <div className="mx-auto  px-4 sm:px-6">
        <div className="flex flex-col lg:justify-between gap-3 py-3 lg:flex-row lg:items-center lg:gap-6">

          {/* Logo */}
          <Link
            href="/"
            aria-label="Ir al inicio de Farmasi Cuba"
            className="flex min-w-0 shrink-0 items-center gap-2"
          >
            <FarmasiLogo
              width={36}
              height={36}
              className="shrink-0 object-contain"
            />

            <span className="flex min-w-0 flex-col leading-tight">
              <span className="font-heading text-lg font-bold tracking-tight">
                Farmasi Cuba
              </span>
              <span className="text-xs text-muted-foreground">
                Belleza original hoy
              </span>
            </span>
          </Link>

          {/* Buscador */}
          <div className="w-full lg:w-1/3">
            <form
                action="/catalogo"
                method="GET"
                role="search"
                className="flex w-full min-w-0 items-center gap-2 rounded-full bg-card px-3 py-1.5 shadow-sm transition-shadow focus-within:ring-2 focus-within:ring-brand-primary/30 lg:flex-1"
            >
                <Search
                size={19}
                className="shrink-0 text-brand-primary"
                aria-hidden="true"
                />

                <input
                type="search"
                name="q"
                aria-label="Buscar productos FARMASI"
                placeholder="Busca labial, base VFX, Dr. C. Tuna..."
                className="min-w-0 flex-1 border-0 bg-transparent px-1 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-0"
                />

                <button
                type="submit"
                className="shrink-0 rounded-full bg-surface-soft px-4 py-2 text-xs font-bold text-brand-primary transition-colors hover:bg-brand-primary hover:text-white"
                >
                Ir
                </button>
            </form>
          </div>
          

          {/* Botones */}
          <div className="absolute right-4 top-3 flex shrink-0 items-center gap-2 sm:right-6 lg:static">
            {/* <Link
              href="/#contacto"
              className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-2 text-xs font-semibold shadow-sm transition-colors hover:bg-accent"
            >
              <Truck
                size={17}
                className="text-brand-primary"
                aria-hidden="true"
              />
              <span>Entregas</span>
            </Link> */}
            <Button className="rounded-full py-5 px-3">
                <Link
                href="/pedido"
                aria-label="Abrir carrito"
                className="inline-flex items-center gap-2"
              >
                <ShoppingBag size={17} aria-hidden="true" />
                <span className="rounded-full bg-brand-yellow px-1.5 py-0.5 text-[11px] font-bold text-stone-900">
                  0
                </span>
              </Link>
            </Button>
            
          </div>

        </div>
      </div>
    </header>
  );
}
