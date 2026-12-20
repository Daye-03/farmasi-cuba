"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, isAdmin } = useAuth();
  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (!isLoginPage && !loading && (!user || !isAdmin)) {
      router.replace("/admin/login");
    }
  }, [isLoginPage, isAdmin, loading, router, user]);

  if (isLoginPage) {
    return children;
  }

  if (loading || !user || !isAdmin) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center">
        <p className="text-muted-foreground">Verificando acceso…</p>
      </main>
    );
  }

  return children;
}
