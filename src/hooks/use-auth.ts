"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  ADMIN_SESSION_MAX_AGE_MS,
  isAdminSessionExpired,
} from "@/lib/supabase/admin-session";

export interface Profile {
  id_user: string;
  full_name: string | null;
  role: "customer" | "admin" | "staff";
}

export function useAuth() {
  const [user, setUser] = useState<{ id: string; email: string | null } | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    let expiryTimeout: ReturnType<typeof setTimeout> | null = null;

    function clearExpiryTimeout() {
      if (expiryTimeout) {
        clearTimeout(expiryTimeout);
        expiryTimeout = null;
      }
    }

    async function expireSession() {
      const { error } = await supabase.auth.signOut({ scope: "local" });
      if (error) {
        console.error("No se pudo cerrar la sesión administrativa vencida", error);
      }
      if (active) {
        setUser(null);
        setProfile(null);
        setLoading(false);
      }
    }

    async function loadProfile(userId: string) {
      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("id_user", userId)
          .maybeSingle();

        if (error) throw error;
        if (active) setProfile(data);
      } catch (error) {
        console.error("Error al cargar el perfil administrativo", error);
        if (active) setProfile(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user ?? null;

      if (!active) return;
      clearExpiryTimeout();

      setUser(
        currentUser
          ? { id: currentUser.id, email: currentUser.email ?? null }
          : null,
      );

      if (!currentUser) {
        setProfile(null);
        setLoading(false);
        return;
      }

      if (isAdminSessionExpired(currentUser.last_sign_in_at)) {
        void expireSession();
        return;
      }

      const signedInAt = Date.parse(currentUser.last_sign_in_at ?? "");
      const expiresIn =
        signedInAt + ADMIN_SESSION_MAX_AGE_MS - Date.now();
      expiryTimeout = setTimeout(() => {
        void expireSession();
      }, Math.max(0, expiresIn));

      setLoading(true);
      setTimeout(() => {
        if (active) void loadProfile(currentUser.id);
      }, 0);
    });

    return () => {
      active = false;
      clearExpiryTimeout();
      subscription.unsubscribe();
    };
  }, []);

  const isAdmin = profile?.role === "admin" || profile?.role === "staff";

  return { user, profile, loading, isAdmin };
}
