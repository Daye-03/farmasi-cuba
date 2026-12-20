import { ShoppingBag } from "lucide-react";
import { AppSidebar } from "@/components/common/app-sidebar";
import { HeaderAdmin } from "@/components/common/header-admin";
import { NavMovil } from "@/components/common/nav-movil";

export const metadata = {
  title: "Administrar pedidos | Farmasi Cuba",
};

export default function AdminOrdersPage() {
  return (
    <main className="h-dvh overflow-hidden bg-[#f7f6f3] text-stone-900">
      <div className="flex h-full overflow-hidden">
        <AppSidebar />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <HeaderAdmin
            icon={<ShoppingBag size={18} aria-hidden="true" />}
            title="Pedidos"
          />
          <NavMovil />
          <section className="flex flex-1 items-center justify-center p-6 text-center">
            <div>
              <h1 className="font-heading text-2xl font-bold">
                Gestión de pedidos
              </h1>
              <p className="mt-2 max-w-lg text-sm text-stone-500">
                El listado administrativo de pedidos todavía no está conectado.
                Los pedidos enviados desde la tienda se guardan en Supabase.
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}