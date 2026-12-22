import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import {
  ADMIN_ACTIVITY_COOKIE,
  isAdminSessionExpired,
  parseAdminActivityTimestamp,
} from "@/lib/supabase/admin-session";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const { url: supabaseUrl, key: supabaseKey } = getSupabaseConfig();

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value, options }) => {
          request.cookies.set(name, value);
          response.cookies.set(name, value, options);
        });

        Object.entries(headers).forEach(([name, value]) => {
          response.headers.set(name, value);
        });
      },
    },
  });

  await supabase.auth.getClaims();

  const pathname = request.nextUrl.pathname;
  const isProtectedAdminRoute =
    pathname.startsWith("/admin") && pathname !== "/admin/login";

  if (isProtectedAdminRoute) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const lastActivityAt = parseAdminActivityTimestamp(
        request.cookies.get(ADMIN_ACTIVITY_COOKIE)?.value,
      );

      if (isAdminSessionExpired(lastActivityAt)) {
        const loginUrl = request.nextUrl.clone();
        loginUrl.pathname = "/admin/login";
        loginUrl.search = "";
        response = NextResponse.redirect(loginUrl);
        response.cookies.delete(ADMIN_ACTIVITY_COOKIE);

        const { error } = await supabase.auth.signOut({ scope: "local" });
        if (error) {
          console.error(
            "No se pudo revocar la sesión administrativa vencida",
            error,
          );
        }
      } else if (lastActivityAt == null) {
        response.cookies.set(ADMIN_ACTIVITY_COOKIE, String(Date.now()), {
          path: "/",
          sameSite: "lax",
        });
      }
    }
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
