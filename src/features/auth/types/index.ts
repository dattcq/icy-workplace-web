import { z } from "zod";
import type { UserRole } from "@/types/database";

export const LoginInputSchema = z.object({
  email: z
    .string()
    .min(1, "Vui lòng nhập email hoặc số điện thoại."),
  password: z
    .string()
    .min(1, "Vui lòng nhập mật khẩu.")
    .min(6, "Mật khẩu phải chứa ít nhất 6 ký tự."),
});

export type LoginInputValues = z.infer<typeof LoginInputSchema>;

export interface AuthState {
  error?: string | null;
  success?: boolean;
  redirectTo?: string;
  fieldErrors?: {
    email?: string[];
    password?: string[];
  };
}

export interface QuickAccount {
  roleName: string;
  role: UserRole;
  email: string;
  password: string;
  subtitle: string;
}
