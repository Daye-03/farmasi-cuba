"use client";

import { useState } from "react";
import { LogOut } from "lucide-react";
import { signOutAdmin } from "@/modules/admin/auth/actions";
import {
  ADMIN_ACTIVITY_COOKIE,
  ADMIN_ACTIVITY_STORAGE_PREFIX,
} from "@/lib/supabase/admin-session";

function clearLocalActivity() {
  try {
    const keysToRemove: string[] = [];
    for (let index = 0; index < window.localStorage.length; index += 1) {
      const key = window.localStorage.key(index);
      if (key?.startsWith(ADMIN_ACTIVITY_STORAGE_PREFIX)) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // Si localStorage no está disponible, la cookie se limpia igualmente.
  }

  document.cookie = `${ADMIN_ACTIVITY_COOKIE}=; path=/; Max-Age=0; SameSite=Lax`;
}

export function AdminLogoutButton() {
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogout() {
    if (isSigningOut) return;

    setError(null);
    setIsSigningOut(true);

    try {
      const result = await signOutAdmin();

      if (result.error) {
        setError(result.error);
        return;
      }

      clearLocalActivity();
      window.location.replace("/admin/login");
    } catch (err) {
      console.error("Error inesperado al cerrar sesión", err);
      setError("No se pudo cerrar la sesión. Inténtalo de nuevo.");
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleLogout}
        disabled={isSigningOut}
        aria-label="Cerrar sesión"
        title="Cerrar sesión"
        className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50/60 px-3 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60 sm:px-4 sm:text-sm"
      >
        <LogOut size={16} aria-hidden="true" />
        <span className="hidden sm:inline">
          {isSigningOut ? "Cerrando sesión…" : "Cerrar sesión"}
        </span>
        <span className="sm:hidden">
          {isSigningOut ? "Saliendo…" : "Salir"}
        </span>
      </button>

      {error && (
        <p
          role="alert"
          className="absolute right-0 top-full z-30 mt-2 w-56 rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-medium text-red-700 shadow-md"
        >
          {error}
        </p>
      )}
    </div>
  );
}
