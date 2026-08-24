import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database, UserRole } from "@/types/database";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const pathname = request.nextUrl.pathname;

  // Ignore static assets & public cron API
  const isPublicAsset =
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api/cron") ||
    pathname.startsWith("/logo-") ||
    pathname.includes(".") ||
    pathname === "/favicon.ico";

  if (isPublicAsset) {
    return supabaseResponse;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isAuthPage = pathname.startsWith("/login");

  // 1. Unauthenticated users -> Redirect to /login
  if (!user) {
    if (!isAuthPage) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      return NextResponse.redirect(url);
    }
    return supabaseResponse;
  }

  // 2. Authenticated users -> Fetch Profile to determine Role
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, status")
    .eq("id", user.id)
    .single();

  const role: UserRole =
    (profile as unknown as { role?: UserRole } | null)?.role || "STAFF_OFFLINE";

  const getDashboardUrl = (userRole: UserRole): string => {
    switch (userRole) {
      case "ADMIN":
        return "/admin/timekeeping";
      case "STAFF_OFFLINE":
        return "/staff/offline/timekeeping";
      case "STAFF_ONLINE":
        return "/staff/online/dashboard";
      default:
        return "/staff/offline/timekeeping";
    }
  };

  // If user is logged in and visits /login or root / -> Redirect to their role dashboard
  if (isAuthPage || pathname === "/") {
    const url = request.nextUrl.clone();
    url.pathname = getDashboardUrl(role);
    return NextResponse.redirect(url);
  }

  // 3. RBAC Role Guards
  // Only ADMIN can access /admin routes
  if (pathname.startsWith("/admin") && role !== "ADMIN") {
    const url = request.nextUrl.clone();
    url.pathname = getDashboardUrl(role);
    return NextResponse.redirect(url);
  }

  // STAFF_ONLINE cannot access /staff/offline timekeeping
  if (pathname.startsWith("/staff/offline") && role === "STAFF_ONLINE") {
    const url = request.nextUrl.clone();
    url.pathname = "/staff/online/dashboard";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}