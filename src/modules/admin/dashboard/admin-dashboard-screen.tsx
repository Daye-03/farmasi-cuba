import { AppImage as Image } from "@/components/app-image";
import Link from "next/link";
import {
  ArrowRight,
  LayoutDashboard,
  Package,
  Settings,
  Sparkles,
  Tags,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdminSummaryCard } from "@/components/common/admin-summary-card";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { HeaderAdmin } from "@/components/common/header-admin";
import { NavMovil } from "@/components/common/nav-movil";
import { AppSidebar } from "@/components/common/app-sidebar";
import { getAdminDashboardData } from "./queries";

export async function AdminDashboardScreen() {
  const data = await getAdminDashboardData();

  if (data.error) {
    return (
      <main className="h-dvh overflow-hidden bg-[#f7f6f3] text-stone-900">
        <div className="flex h-full overflow-hidden">
          <AppSidebar />
          <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
            <HeaderAdmin
              icon={<LayoutDashboard size={18} aria-hidden="true" />}
              title="Resumen"
            />
            <NavMovil />
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-7 sm:py-8">
                <p className="text-destructive">
                  Error al conectar con Supabase: {data.error}
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="h-dvh overflow-hidden bg-[#f7f6f3] text-stone-900">
      <div className="flex h-full overflow-hidden">
        <AppSidebar />

        <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          
          <HeaderAdmin
            icon={<LayoutDashboard size={18} aria-hidden="true" />}
            title="Resumen"
          />

          <NavMovil />

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-7 sm:py-8">
              <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#8d0829] via-[#b80035] to-[#d83b53] p-6 text-white shadow-lg sm:p-8 lg:p-10">
                <div className="pointer-events-none absolute -right-10 -top-20 size-72 rounded-full border-[40px] border-white/5" />
                <div className="pointer-events-none absolute -bottom-36 right-40 size-72 rounded-full border-[1px] border-white/10" />
                <div className="relative max-w-2xl">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em]">
                    <Sparkles size={14} aria-hidden="true" />
                    Panel de administración
                  </span>
                  <h2 className="mt-4 font-heading text-2xl font-bold leading-tight sm:text-3xl lg:text-4xl">
                    Hola, bienvenida a tu espacio de gestión
                  </h2>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
                    Desde aquí podrás organizar tus productos y preparar la
                    tienda para tus clientes. Este resumen se actualiza con la
                    información real de tu tienda.
                  </p>
                  <Button variant='secondary' className="mt-4">
                    <Link
                      href="/admin/productos"
                      className="flex items-center gap-2"
                    >
                      Gestionar productos
                      <ArrowRight size={17} aria-hidden="true" />
                    </Link>
                    
                  </Button>
                </div>
              </section>

              <div className="mb-4 mt-8 flex items-end justify-between gap-3">
                <div>
                  <h2 className="font-heading text-xl font-bold">
                    Vista general
                  </h2>
                  <p className="mt-1 text-xs text-stone-500">
                    Datos actualizados desde Supabase
                  </p>
                </div>
                <Badge
                  variant="secondary"
                  className="h-auto rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-800"
                >
                  En vivo
                </Badge>
              </div>

              <section
                aria-label="Resumen de la tienda"
                className="grid grid-cols-2 gap-3"
              >
                <AdminSummaryCard
                  label="Productos"
                  value={data.productCount}
                  detail="En el catálogo de la tienda"
                  icon={<Package size={18} />}
                  accent="rose"
                  heading
                  valueClassName="font-heading text-xl font-bold sm:text-2xl"
                />
                <AdminSummaryCard
                  label="Categorías"
                  value={data.categoryCount}
                  detail="Categorías activas"
                  icon={<Tags size={18} />}
                  accent="purple"
                  heading
                  valueClassName="font-heading text-xl font-bold sm:text-2xl"
                />
                <AdminSummaryCard
                  label="Ofertas activas"
                  value={data.activeOfferCount}
                  detail={`${data.activeComboCount} combos · ${data.discountedProductCount} productos con descuento`}
                  icon={<Sparkles size={18} />}
                  accent="amber"
                  heading
                  valueClassName="font-heading text-xl font-bold sm:text-2xl"
                />
              </section>

              <div className="mt-6 grid items-start gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)]">
                <Card className="gap-0 rounded-2xl border border-stone-200 bg-white py-0 shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between border-b border-stone-100 px-4 py-4 sm:px-5">
                    <div>
                      <CardTitle className="font-bold">
                        Productos recientes
                      </CardTitle>
                      <p className="mt-1 text-xs text-stone-500">
                        Últimos productos añadidos al catálogo
                      </p>
                    </div>
                    <Link
                      href="/admin/productos"
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#a0002e] hover:underline"
                    >
                      Ver productos
                      <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </CardHeader>
                  <CardContent className="p-0">
                    {data.recentProducts.length > 0 ? (
                      <ul className="divide-y divide-stone-100">
                        {data.recentProducts.map((product) => (
                          <li
                            key={product.product_id}
                            className="flex items-center gap-3 px-4 py-3 sm:px-5"
                          >
                            <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-stone-100">
                              <Image
                                src={product.image}
                                alt=""
                                fill
                                sizes="48px"
                                className="object-cover"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold">
                                {product.name}
                              </p>
                              <p className="mt-0.5 truncate text-xs text-stone-500">
                                {product.category}
                              </p>
                            </div>
                            <span className="font-mono text-sm font-bold text-stone-800">
                              ${product.price.toFixed(2)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="px-4 py-10 text-center text-sm text-stone-500 sm:px-5">
                        Aún no hay productos en el catálogo.
                      </p>
                    )}
                  </CardContent>
                </Card>

                <Card className="rounded-2xl border p-4 border-stone-200 bg-white shadow-sm">
                  <CardHeader className="p-0">
                    <CardTitle className="font-bold">
                      Accesos rápidos
                    </CardTitle>
                    <p className="text-xs text-stone-500">
                      Continúa con la configuración de tu tienda.
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-2 p-0">
                    <QuickLink
                      href="/admin/productos"
                      icon={<Package size={17} />}
                      title="Administrar productos"
                      description="Editar catálogo, precios e imágenes"
                    />
                    <QuickLink
                      href="/admin/ofertas"
                      icon={<Sparkles size={17} />}
                      title="Administrar ofertas"
                      description="Crear combos y descuentos"
                    />
                    <QuickLink
                      href="/admin/configuracion"
                      icon={<Settings size={17} />}
                      title="Configurar tienda"
                      description="Editar contacto y datos de entrega"
                    />
                  </CardContent>
                </Card>
              </div>

              <p className="mt-6 text-center text-[11px] text-stone-400">
                FARMASI Cuba · Panel administrativo · Datos en tiempo real
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function QuickLink({
  href,
  icon,
  title,
  description,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-xl bg-stone-50 px-3 py-3 text-stone-800 transition-colors hover:bg-[#fff0f3]"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#a0002e]">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{title}</span>
        <span className="block truncate text-xs text-stone-500">
          {description}
        </span>
      </span>
      <ArrowRight size={16} className="shrink-0 text-stone-400" />
    </Link>
  );
}
