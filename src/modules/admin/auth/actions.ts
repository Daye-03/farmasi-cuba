"use server";

import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { ADMIN_ACTIVITY_COOKIE } from "@/lib/supabase/admin-session";

export interface AdminLoginResult {
  error: string | null;
}

export async function signInAdmin(
  email: string,
  password: string,
): Promise<AdminLoginResult> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      console.error("Error al iniciar sesión en el panel administrativo", error);
      return {
        error:
          error.message === "Invalid login credentials"
            ? "El correo o la contraseña no son correctos."
            : "No se pudo iniciar sesión. Inténtalo de nuevo.",
      };
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id_user", data.user.id)
      .maybeSingle();

    if (profileError) {
      console.error("Error al verificar el rol administrativo", profileError);
      await supabase.auth.signOut();
      return {
        error:
          "No se pudo verificar el permiso de esta cuenta. Comprueba su perfil en Supabase.",
      };
    }

    if (profile?.role !== "admin" && profile?.role !== "staff") {
      await supabase.auth.signOut();
      return {
        error:
          "Esta cuenta no tiene permisos para acceder al panel administrativo.",
      };
    }

    return { error: null };
  } catch (error) {
    console.error("Error inesperado durante el inicio de sesión", error);
    return {
      error:
        "No se pudo conectar con el servidor de autenticación. Inténtalo de nuevo.",
    };
  }
}

export async function signOutAdmin(): Promise<AdminLoginResult> {
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut({ scope: "local" });

    if (error) {
      console.error("Error al cerrar sesión en el panel administrativo", error);
      return {
        error: "No se pudo cerrar la sesión. Inténtalo de nuevo.",
      };
    }

    const cookieStore = await cookies();
    cookieStore.delete(ADMIN_ACTIVITY_COOKIE);

    return { error: null };
  } catch (error) {
    console.error("Error inesperado al cerrar sesión", error);
    return {
      error:
        "No se pudo conectar con el servidor para cerrar la sesión. Inténtalo de nuevo.",
    };
  }
}
