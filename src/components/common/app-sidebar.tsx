"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  CircleHelp,
  Cloud,
  CloudOff,
  LayoutDashboard,
  Package,
  Settings,
  Sparkles,
  Tags,
  type LucideIcon,
} from "lucide-react";
import { FarmasiLogo } from "@/components/logo-farmasi";
import { createClient } from "@/lib/supabase/client";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@/components/ui/sidebar";

const mainNavigation: {
  href: string;
  label: string;
  icon: LucideIcon;
}[] = [
  { href: "/admin", label: "Resumen", icon: LayoutDashboard },
  { href: "/admin/productos", label: "Productos", icon: Package },
  { href: "/admin/ofertas", label: "Ofertas", icon: Sparkles },
  { href: "/admin/categorias", label: "Categorías", icon: Tags },
];

export function AppSidebar() {
  const pathname = usePathname();
  const [supabaseStatus, setSupabaseStatus] = useState<
    "checking" | "connected" | "disconnected"
  >("checking");

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    async function checkConnection() {
      try {
        const { error } = await supabase
          .from("products")
          .select("product_id", { head: true })
          .limit(1);

        if (!active) return;
        if (error) {
          console.error("No se pudo comprobar la conexión con Supabase", error);
          setSupabaseStatus("disconnected");
          return;
        }
        setSupabaseStatus("connected");
      } catch (error) {
        console.error("No se pudo comprobar la conexión con Supabase", error);
        if (active) setSupabaseStatus("disconnected");
      }
    }

    void checkConnection();

    return () => {
      active = false;
    };
  }, []);

  function isActive(href: string) {
    return href === "/admin"
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);
  }

  const currentSectionUsesSupabase =
    pathname === "/admin/productos" ||
    pathname === "/admin/categorias" ||
    pathname === "/admin/ofertas" ||
    pathname === "/admin/configuracion";
  const connectionLabel =
    supabaseStatus === "checking"
      ? "Comprobando Supabase…"
      : supabaseStatus === "connected"
        ? "Supabase conectado"
        : "Sin conexión a Supabase";
  const sectionMessage = currentSectionUsesSupabase
    ? supabaseStatus === "connected"
      ? "Los cambios de esta sección se guardan en la base de datos."
      : "No guardes cambios hasta restablecer la conexión."
    : pathname === "/admin/pedidos"
      ? "El listado administrativo de pedidos todavía no está conectado."
      : "Esta sección sigue en demostración; sus cambios no se guardan.";

  return (
    <SidebarProvider className="hidden h-full min-h-0 w-64 shrink-0 lg:flex">
      <Sidebar
        collapsible="none"
        className="h-full border-r border-stone-200 bg-white"
      >
        <SidebarHeader className="border-b border-stone-100 p-0">
          <Link
            href="/"
            className="flex h-[76px] items-center gap-3 px-6"
          >
            <FarmasiLogo width={40} height={40} className="shrink-0" />
            <span>
              <span className="block font-heading font-bold">FARMASI</span>
              <span className="block text-xs text-stone-500">
                Panel de tienda
              </span>
            </span>
          </Link>
        </SidebarHeader>

        <SidebarContent className="gap-0">
          <SidebarGroup className="px-4 py-6">
            <SidebarGroupLabel className="h-auto px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-stone-400">
              Gestión
            </SidebarGroupLabel>
            <SidebarMenu className="mt-3 gap-1">
              {mainNavigation.map(({ href, label, icon: Icon }) => (
                <SidebarMenuItem key={href}>
                  <SidebarMenuButton
                    render={<Link href={href} />}
                    isActive={isActive(href)}
                    aria-current={isActive(href) ? "page" : undefined}
                    className="h-10 rounded-xl px-3 text-stone-600 hover:bg-stone-100 hover:text-stone-900 data-active:bg-[#fff0f3] data-active:font-semibold data-active:text-[#a00032]"
                  >
                    <Icon aria-hidden="true" />
                    <span>{label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="mt-auto border-t border-stone-100 p-4">
          <div
            className={`mb-3 rounded-xl p-3 ${
              supabaseStatus === "connected"
                ? "bg-emerald-50"
                : supabaseStatus === "disconnected"
                  ? "bg-amber-50"
                  : "bg-stone-50"
            }`}
            aria-live="polite"
          >
            <div
              className={`flex items-center gap-2 text-sm font-semibold ${
                supabaseStatus === "connected"
                  ? "text-emerald-800"
                  : supabaseStatus === "disconnected"
                    ? "text-amber-900"
                    : "text-stone-700"
              }`}
            >
              {supabaseStatus === "disconnected" ? (
                <CloudOff size={16} aria-hidden="true" />
              ) : supabaseStatus === "checking" ? (
                <CircleHelp size={16} aria-hidden="true" />
              ) : (
                <Cloud size={16} aria-hidden="true" />
              )}
              {connectionLabel}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-stone-600">
              {sectionMessage}
            </p>
          </div>
          <SidebarMenu className="gap-1">
            <SidebarMenuItem>
              <SidebarMenuButton
                render={<Link href="/admin/configuracion" />}
                isActive={isActive("/admin/configuracion")}
                aria-current={
                  isActive("/admin/configuracion") ? "page" : undefined
                }
                className="h-10 rounded-xl px-3 text-stone-600 hover:bg-stone-100 hover:text-stone-900 data-active:bg-[#fff0f3] data-active:font-semibold data-active:text-[#a00032]"
              >
                <Settings aria-hidden="true" />
                <span>Configuración</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                render={<Link href="/" />}
                className="h-10 rounded-xl px-3 text-stone-500 hover:bg-stone-100 hover:text-stone-900"
              >
                <ArrowUpRight aria-hidden="true" />
                <span>Ver tienda</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
    </SidebarProvider>
  );
}
