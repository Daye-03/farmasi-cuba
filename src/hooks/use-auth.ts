"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  ADMIN_ACTIVITY_COOKIE,
  ADMIN_ACTIVITY_STORAGE_PREFIX,
  getAdminSessionRemainingMs,
  isAdminSessionExpired,
  parseAdminActivityTimestamp,
} from "@/lib/supabase/admin-session";

const ACTIVITY_PERSIST_INTERVAL_MS = 5000;
const ACTIVITY_EVENTS = [
  "pointerdown",
  "keydown",
  "scroll",
  "touchstart",
] as const;

export interface Profile {
  id_user: string;
  full_name: string | null;
  role: "customer" | "admin" | "staff";
}

function getActivityStorageKey(userId: string) {
  return `${ADMIN_ACTIVITY_STORAGE_PREFIX}${userId}`;
}

function readActivityCookie(): number | null {
  const prefix = `${ADMIN_ACTIVITY_COOKIE}=`;
  const cookie = document.cookie
    .split("; ")
    .find((entry) => entry.startsWith(prefix));
  if (!cookie) return null;

  return parseAdminActivityTimestamp(cookie.slice(prefix.length));
}

function writeActivityCookie(timestamp: number) {
  document.cookie = `${ADMIN_ACTIVITY_COOKIE}=${timestamp}; path=/; SameSite=Lax`;
}

function clearActivityCookie() {
  document.cookie = `${ADMIN_ACTIVITY_COOKIE}=; path=/; Max-Age=0; SameSite=Lax`;
}

function readLocalActivity(userId: string): number | null {
  try {
    return parseAdminActivityTimestamp(
      window.localStorage.getItem(getActivityStorageKey(userId)),
    );
  } catch {
    return null;
  }
}

export function useAuth() {
  const [user, setUser] = useState<{ id: string; email: string | null } | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    let expiryTimeout: ReturnType<typeof setTimeout> | null = null;
    let currentUserId: string | null = null;
    let lastActivityAt = 0;
    let lastPersistedAt = 0;

    function clearExpiryTimeout() {
      if (expiryTimeout) {
        clearTimeout(expiryTimeout);
        expiryTimeout = null;
      }
    }

    function persistActivity(userId: string, timestamp: number) {
      try {
        window.localStorage.setItem(
          getActivityStorageKey(userId),
          String(timestamp),
        );
      } catch {
        // Si el almacenamiento no está disponible, la cookie sigue siendo la fuente.
      }
      writeActivityCookie(timestamp);
    }

    function clearPersistedActivity(userId: string) {
      try {
        window.localStorage.removeItem(getActivityStorageKey(userId));
      } catch {
        // Ignorar errores de almacenamiento.
      }
    }

    async function expireSession() {
      clearExpiryTimeout();
      const userId = currentUserId;
      currentUserId = null;
      lastActivityAt = 0;
      lastPersistedAt = 0;

      if (userId) clearPersistedActivity(userId);
      clearActivityCookie();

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

    function scheduleExpiry() {
      clearExpiryTimeout();

      if (!active || !currentUserId || !lastActivityAt) return;

      const remaining = getAdminSessionRemainingMs(lastActivityAt);
      expiryTimeout = setTimeout(() => {
        if (isAdminSessionExpired(lastActivityAt)) {
          void expireSession();
        } else {
          scheduleExpiry();
        }
      }, remaining);
    }

    function registerActivity() {
      if (!active || !currentUserId) return;

      const now = Date.now();
      lastActivityAt = now;
      scheduleExpiry();

      if (now - lastPersistedAt >= ACTIVITY_PERSIST_INTERVAL_MS) {
        lastPersistedAt = now;
        persistActivity(currentUserId, now);
      }
    }

    function persistCurrentActivity() {
      if (!active || !currentUserId || !lastActivityAt) return;

      lastPersistedAt = lastActivityAt;
      persistActivity(currentUserId, lastActivityAt);
    }

    function handleStorage(event: StorageEvent) {
      if (!active || !currentUserId) return;
      if (event.key !== getActivityStorageKey(currentUserId)) return;

      const timestamp = parseAdminActivityTimestamp(event.newValue);
      if (timestamp == null || timestamp <= lastActivityAt) return;

      lastActivityAt = timestamp;
      lastPersistedAt = Math.max(lastPersistedAt, timestamp);
      scheduleExpiry();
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
        if (currentUserId) clearPersistedActivity(currentUserId);
        currentUserId = null;
        lastActivityAt = 0;
        lastPersistedAt = 0;
        clearActivityCookie();
        setProfile(null);
        setLoading(false);
        return;
      }

      const userId = currentUser.id;
      const userChanged = currentUserId !== userId;
      currentUserId = userId;

      const signedInAt = Date.parse(currentUser.last_sign_in_at ?? "");
      const storedActivity = Math.max(
        readLocalActivity(userId) ?? 0,
        readActivityCookie() ?? 0,
      );
      let nextActivity =
        storedActivity ||
        (Number.isFinite(signedInAt) ? signedInAt : Date.now());

      if (Number.isFinite(signedInAt) && nextActivity < signedInAt) {
        nextActivity = signedInAt;
      }

      if (userChanged) {
        lastActivityAt = nextActivity;
      } else if (nextActivity > lastActivityAt) {
        lastActivityAt = nextActivity;
      }

      if (isAdminSessionExpired(lastActivityAt)) {
        setTimeout(() => {
          if (active) void expireSession();
        }, 0);
        return;
      }

      lastPersistedAt = lastActivityAt;
      persistActivity(userId, lastActivityAt);
      scheduleExpiry();

      setLoading(true);
      setTimeout(() => {
        if (active) void loadProfile(userId);
      }, 0);
    });

    ACTIVITY_EVENTS.forEach((eventName) => {
      window.addEventListener(eventName, registerActivity, {
        capture: eventName === "scroll",
        passive: true,
      });
    });
    window.addEventListener("storage", handleStorage);
    window.addEventListener("pagehide", persistCurrentActivity);

    return () => {
      active = false;
      clearExpiryTimeout();
      ACTIVITY_EVENTS.forEach((eventName) => {
        window.removeEventListener(eventName, registerActivity, {
          capture: eventName === "scroll",
        });
      });
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("pagehide", persistCurrentActivity);
      subscription.unsubscribe();
    };
  }, []);

  const isAdmin = profile?.role === "admin" || profile?.role === "staff";

  return { user, profile, loading, isAdmin };
}
