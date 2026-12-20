/*
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { createClient } from "@/lib/supabase/client";

export default function AdminPage() {
  const router = useRouter();
  const { user, loading, isAdmin } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/admin/login");
    }
  }, [loading, router, user]);

  async function handleSignOut() {
    setIsSigningOut(true);
    setSignOutError(null);
    try {
      const { error } = await createClient().auth.signOut();

      if (error) {
        console.error("Error al cerrar la sesión administrativa", error);
        setSignOutError("No se pudo cerrar la sesión. Inténtalo de nuevo.");
        return;
      }

      router.replace("/admin/login");
      router.refresh();
    } catch (error) {
      console.error("Error inesperado al cerrar la sesión administrativa", error);
      setSignOutError("No se pudo cerrar la sesión. Inténtalo de nuevo.");
    } finally {
      setIsSigningOut(false);
    }
  }

  if (loading || !user) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center">
        <p className="text-muted-foreground">Verificando acceso…</p>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-4 text-center">
        <h1 className="font-heading text-2xl font-bold">Acceso no autorizado</h1>
        <p className="mt-2 text-muted-foreground">
          Esta cuenta no tiene permisos para administrar la tienda.
        </p>
        {signOutError && (
          <p role="alert" className="mt-4 text-sm text-destructive">
            {signOutError}
          </p>
        )}
        <Button
          type="button"
          variant="outline"
          className="mt-5"
          onClick={handleSignOut}
          disabled={isSigningOut}
        >
          {isSigningOut ? "Cerrando sesión…" : "Cerrar sesión"}
        </Button>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-[65vh] max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
            Administración
          </p>
          <h1 className="mt-2 font-heading text-3xl font-bold">
            Panel de Farmasi Cuba
          </h1>
          <p className="mt-2 text-muted-foreground">
            Sesión iniciada como {user.email ?? "usuario autorizado"}.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={handleSignOut}
          disabled={isSigningOut}
        >
          {isSigningOut ? "Cerrando sesión…" : "Cerrar sesión"}
        </Button>
      </div>

      {signOutError && (
        <p role="alert" className="mt-4 text-sm text-destructive">
          {signOutError}
        </p>
      )}

      <section className="mt-8 rounded-2xl border border-border bg-card p-6">
        <h2 className="font-heading text-lg font-bold">Acceso confirmado</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Tu cuenta tiene permisos administrativos. Puedes volver al catálogo
          mientras se habilitan las herramientas de gestión.
        </p>
        <Button render={<Link href="/catalogo" />} className="mt-5">
          Ir al catálogo
        </Button>
      </section>
    </main>
  );
}
*/
import { AdminDashboardScreen } from "@/modules/admin/dashboard/admin-dashboard-screen";

export const metadata = {
  title: "Resumen administrativo | Farmasi Cuba",
};

export default function AdminDashboardPage() {
  return <AdminDashboardScreen />;
}