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

    supabase.auth.getUser().then(async ({ data: { user: u }, error }) => {
      if (error || !u) {
        setLoading(false);
        return;
      }

      setUser({ id: u.id, email: u.email ?? null });

      const { data: prof } = await supabase
        .from("profiles")
        .select("*")
        .eq("id_user", u.id)
        .single();

      setProfile(prof ?? null);
      setLoading(false);
    });
  }, []);

  const isAdmin = profile?.role === "admin" || profile?.role === "staff";

  return { user, profile, loading, isAdmin };
}
