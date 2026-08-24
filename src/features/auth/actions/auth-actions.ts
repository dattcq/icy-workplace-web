"use server";

import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import type { Profile } from "@/types/database";
import type { AuthState } from "../types";
import { getDefaultDashboardForRole } from "../utils";

export async function loginAction(
  prevState: AuthState | null,
  formData: FormData
): Promise<AuthState> {
  const email = (formData.get("email") as string)?.trim();
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "Vui lòng nhập đầy đủ Email và Mật khẩu." };
  }

  const supabase = await createClient();

  const { data: authData, error: authError } =
    await supabase.auth.signInWithPassword({
      email,
      password,
    });

  if (authError || !authData.user) {
    return {
      error:
        authError?.message === "Invalid login credentials"
          ? "Email hoặc mật khẩu không chính xác."
          : authError?.message || "Đăng nhập không thành công.",
    };
  }

  // Fetch profile to get role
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
}

export async function logoutAction(): Promise<{ success: boolean }> {
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();
    return { success: true };
  } catch (error) {
    return { success: true };
  }
}

export async function getCurrentUser(): Promise<{
  user: any | null;
  profile: Profile | null;
}> {
  try {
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
}
