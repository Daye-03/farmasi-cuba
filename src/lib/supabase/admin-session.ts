export const ADMIN_SESSION_INACTIVITY_MS = 30 * 60 * 1000;
export const ADMIN_ACTIVITY_COOKIE = "farmasi_admin_last_activity";
export const ADMIN_ACTIVITY_STORAGE_PREFIX = "farmasi_admin_last_activity:";

export function parseAdminActivityTimestamp(
  value: string | null | undefined,
): number | null {
  if (!value) return null;

  const timestamp = Number(value);
  if (!Number.isFinite(timestamp) || timestamp <= 0) return null;

  return timestamp;
}

export function isAdminSessionExpired(
  lastActivityAt: number | null | undefined,
  now = Date.now(),
): boolean {
  if (lastActivityAt == null) return false;

  return now - lastActivityAt >= ADMIN_SESSION_INACTIVITY_MS;
}

export function getAdminSessionRemainingMs(
  lastActivityAt: number | null | undefined,
  now = Date.now(),
): number {
  if (lastActivityAt == null) return ADMIN_SESSION_INACTIVITY_MS;

  return Math.max(0, lastActivityAt + ADMIN_SESSION_INACTIVITY_MS - now);
}
