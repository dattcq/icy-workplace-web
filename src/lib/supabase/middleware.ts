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
    pathname.startsWith("/icycube_") ||
    pathname.includes(".") ||
    pathname === "/favicon.ico";

  if (isPublicAsset) {
    return supabaseResponse;
  }

  const isAuthPage = pathname.startsWith("/login");

  // Helper điều hướng theo vai trò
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

  // ==========================================
  // 1. MOCK MODE (Chạy Offline không qua Supabase)
  // ==========================================
  if (process.env.NEXT_PUBLIC_USE_MOCK === "true") {
    const mockSession = request.cookies.get("icy_mock_session")?.value;

    // A. Chưa đăng nhập
    if (!mockSession) {
      if (!isAuthPage) {
        const url = request.nextUrl.clone();
        url.pathname = "/login";
        return NextResponse.redirect(url);
      }
      return supabaseResponse;
    }

    // B. Đã đăng nhập -> Xác định vai trò từ mock session
    let role: UserRole = "STAFF_OFFLINE";
    if (mockSession === "mock-admin-001") {
      role = "ADMIN";
    } else if (mockSession === "mock-online-003") {
      role = "STAFF_ONLINE";
    }

    // C. Đang ở /login hoặc / -> Chuyển về Dashboard tương ứng
    if (isAuthPage || pathname === "/") {
      const url = request.nextUrl.clone();
      url.pathname = getDashboardUrl(role);
      return NextResponse.redirect(url);
    }

    // D. RBAC Guards: Chặn truy cập trái quyền
    if (pathname.startsWith("/admin") && role !== "ADMIN") {
      const url = request.nextUrl.clone();
      url.pathname = getDashboardUrl(role);
      return NextResponse.redirect(url);
    }

    if (pathname.startsWith("/staff/offline") && role === "STAFF_ONLINE") {
      const url = request.nextUrl.clone();
      url.pathname = "/staff/online/dashboard";
      return NextResponse.redirect(url);
    }

    return supabaseResponse;
  }

  // ==========================================
  // 2. SUPABASE CLOUD MODE (Chạy với Supabase thật)
  // ==========================================
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    // 1. Unauthenticated users -> Redirect to /login
    if (!user) {
      if (!isAuthPage) {
        const url = request.nextUrl.clone();
        url.pathname = "/login";
        return NextResponse.redirect(url);
      }
      return supabaseResponse;
    }

    // 2. Authenticated users -> Lấy Role từ metadata trước để tối ưu độ trễ, tránh query DB lặp lại
    let role: UserRole =
      (user.user_metadata?.role as UserRole) || "STAFF_OFFLINE";

    if (!user.user_metadata?.role) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role, status")
        .eq("id", user.id)
        .single();

      if ((profile as any)?.role) {
        role = (profile as any).role;
      }
    }

    // If user is logged in and visits /login or root / -> Redirect to their role dashboard
    if (isAuthPage || pathname === "/") {
      const url = request.nextUrl.clone();
      url.pathname = getDashboardUrl(role);
      return NextResponse.redirect(url);
    }

    // 3. RBAC Role Guards
    if (pathname.startsWith("/admin") && role !== "ADMIN") {
      const url = request.nextUrl.clone();
      url.pathname = getDashboardUrl(role);
      return NextResponse.redirect(url);
    }

    if (pathname.startsWith("/staff/offline") && role === "STAFF_ONLINE") {
      const url = request.nextUrl.clone();
      url.pathname = "/staff/online/dashboard";
      return NextResponse.redirect(url);
    }

    return supabaseResponse;
  } catch (error) {
    // Nếu Supabase ngắt kết nối trong mode thật, fallback an toàn về login
    if (!isAuthPage) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      return NextResponse.redirect(url);
    }
    return supabaseResponse;
  }

}