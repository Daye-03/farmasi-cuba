export const ADMIN_SESSION_MAX_AGE_MS = 1800000;

export function isAdminSessionExpired(
  lastSignInAt: string | null | undefined,
  now = Date.now(),
): boolean {
  if (!lastSignInAt) return true;

  const signedInAt = Date.parse(lastSignInAt);
  return (
    !Number.isFinite(signedInAt) ||
    now - signedInAt >= ADMIN_SESSION_MAX_AGE_MS
  );
}
