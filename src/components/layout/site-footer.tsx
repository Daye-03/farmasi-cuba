import Link from "next/link";
import { FarmasiLogo } from "@/components/logo-farmasi";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between">
        <Link
          href="/"
          className="flex items-center gap-3"
          aria-label="Farmasi Cuba, inicio"
        >
          <FarmasiLogo width={36} height={36} />
          <span>
            <span className="block font-heading font-bold">Farmasi Cuba</span>
            <span className="block text-sm text-muted-foreground">
              Belleza y cuidado personal
            </span>
          </span>
        </Link>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
          <Link href="/catalogo" className="hover:text-primary">
            Catálogo
          </Link>
          <Link href="/pedido" className="hover:text-primary">
            Mi pedido
          </Link>
          <Link href="/#como-pedir" className="hover:text-primary">
            Cómo pedir
          </Link>
        </nav>
      </div>
    </footer>
  );
}
