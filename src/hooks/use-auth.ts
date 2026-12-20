"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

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

      setLoading(true);
      setTimeout(() => {
        if (active) void loadProfile(currentUser.id);
      }, 0);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const isAdmin = profile?.role === "admin" || profile?.role === "staff";

  return { user, profile, loading, isAdmin };
}
