"use server";

import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import { cache } from "react";
import type { Profile } from "@/types/database";
import { LoginInputSchema, type AuthState } from "../types";
import {
  getDefaultDashboardForRole,
  isMockMode,
  validateMockCredentials,
  getMockProfileById,
  MOCK_SESSION_COOKIE_NAME,
} from "../utils";

export async function loginAction(
  prevState: AuthState | null,
  formData: FormData
): Promise<AuthState> {
  const rawEmail = formData.get("email");
  const rawPassword = formData.get("password");

  const validationResult = LoginInputSchema.safeParse({
    email: typeof rawEmail === "string" ? rawEmail.trim() : "",
    password: typeof rawPassword === "string" ? rawPassword : "",
  });

  if (!validationResult.success) {
    const flattened = validationResult.error.flatten().fieldErrors;
    const firstError =
      flattened.email?.[0] || flattened.password?.[0] || "Dữ liệu nhập vào chưa hợp lệ.";
    return {
      success: false,
      error: firstError,
      fieldErrors: flattened,
    };
  }

  const { email, password } = validationResult.data;

  // --- 1. MOCK MODE (Môi trường phát triển cục bộ khi chưa cấu hình Supabase Cloud) ---
  if (isMockMode()) {
    const mockUser = validateMockCredentials(email, password);
    if (!mockUser) {
      return {
        success: false,
        error: "Email hoặc mật khẩu không chính xác. Vui lòng kiểm tra lại.",
      };
    }

    // Thiết lập Session Cookie an toàn cho Mock User
    const cookieStore = cookies();
    cookieStore.set(MOCK_SESSION_COOKIE_NAME, mockUser.id, {
      httpOnly: true,
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7, // 7 ngày
    });

    const targetUrl = getDefaultDashboardForRole(mockUser.profile.role);
    return {
      success: true,
      redirectTo: targetUrl,
    };
  }

  // --- 2. SUPABASE CLOUD MODE (Môi trường máy chủ thực tế) ---
  try {
    let loginEmail = email.trim();

    // Nếu người dùng nhập số điện thoại thay vì email
    if (!loginEmail.includes("@")) {
      const cleanPhone = loginEmail.replace(/\D/g, "");
      try {
        const { createAdminClient } = await import("@/lib/supabase/admin");
        const adminClient = createAdminClient();

        // Tìm email tương ứng với SĐT trong bảng profiles
        const { data: profile } = (await (adminClient
          .from("profiles") as any)
          .select("email")
          .eq("phone", cleanPhone || loginEmail)
          .maybeSingle()) as { data: { email?: string } | null };

        if (profile?.email) {
          loginEmail = profile.email;
        } else {
          loginEmail = `${cleanPhone || loginEmail}@icy.vn`;
        }
      } catch {
        loginEmail = `${cleanPhone || loginEmail}@icy.vn`;
      }
    }

    const supabase = await createClient();

    const { data: authData, error: authError } =
      await supabase.auth.signInWithPassword({
        email: loginEmail,
        password,
      });

    if (authError || !authData.user) {
      return {
        success: false,
        error:
          authError?.message === "Invalid login credentials"
            ? "Email hoặc mật khẩu không chính xác. Vui lòng kiểm tra lại."
            : authError?.message || "Đăng nhập không thành công. Vui lòng thử lại.",
      };
    }

    // Lấy thông tin hồ sơ người dùng để xác định vai trò
    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", authData.user.id)
      .single();

    const role = (profile as unknown as Profile | null)?.role || "STAFF_OFFLINE";
    const targetUrl = getDefaultDashboardForRole(role);

    return {
      success: true,
      redirectTo: targetUrl,
    };
  } catch (err: unknown) {
    return {
      success: false,
      error: "Không thể kết nối đến máy chủ xác thực. Vui lòng kiểm tra lại đường truyền mạng.",
    };
  }
}

export async function logoutAction(): Promise<{ success: boolean }> {
  try {
    const cookieStore = cookies();
    cookieStore.delete(MOCK_SESSION_COOKIE_NAME);

    if (!isMockMode()) {
      const supabase = await createClient();
      await supabase.auth.signOut();
    }
    return { success: true };
  } catch (error) {
    return { success: true };
  }
}

const getCachedCurrentUser = cache(async (): Promise<{
  user: any | null;
  profile: Profile | null;
}> => {
  try {
    // 1. Kiểm tra session từ Mock Cookie nếu đang chạy Mock Mode
    if (isMockMode()) {
      const cookieStore = cookies();
      const mockSessionId = cookieStore.get(MOCK_SESSION_COOKIE_NAME)?.value;
      if (mockSessionId) {
        const profile = getMockProfileById(mockSessionId);
        if (profile) {
          return {
            user: { id: profile.id, email: profile.email },
            profile,
          };
        }
      }
      return { user: null, profile: null };
    }

    // 2. Lấy session thật từ Supabase Auth
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { user: null, profile: null };
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    return {
      user,
      profile: (profile as unknown as Profile) || null,
    };
  } catch (error) {
    return { user: null, profile: null };
  }
});

export async function getCurrentUser(): Promise<{
  user: any | null;
  profile: Profile | null;
}> {
  return getCachedCurrentUser();
}
