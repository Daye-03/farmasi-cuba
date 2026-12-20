"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const navigationItems = [
  { href: "/admin", label: "Resumen" },
  { href: "/admin/productos", label: "Productos" },
  { href: "/admin/ofertas", label: "Ofertas" },
  { href: "/admin/categorias", label: "Categorías" },
  { href: "/admin/configuracion", label: "Configuración" },
];

export function NavMovil() {
  const pathname = usePathname();
  const activeHref =
    navigationItems.find(
      ({ href }) =>
        pathname === href ||
        (href !== "/admin" && pathname.startsWith(`${href}/`)),
    )?.href ?? "/admin";

  return (
    <nav
      aria-label="Secciones de administración"
      className="shrink-0 lg:hidden"
    >
      <Tabs value={activeHref}>
        <TabsList className="h-auto  px-2 w-full justify-start gap-1 overflow-x-auto rounded-none border-b border-stone-200 bg-white ">
          {navigationItems.map(({ href, label }) => (
            <TabsTrigger
              key={href}
              value={href}
              nativeButton={false}
              render={
                <Link
                  href={href}
                  aria-current={activeHref === href ? "page" : undefined}
                />
              }
              className="h-auto flex-none shrink-0 rounded-full px-3 text-xs text-stone-500 data-active:bg-[#fff0f3] data-active:font-bold data-active:text-[#a0002e]"
            >
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </nav>
  );
}
