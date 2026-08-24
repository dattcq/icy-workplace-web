import type { UserRole } from "@/types/database";

export interface AuthState {
  error?: string | null;
  success?: boolean;
  redirectTo?: string;
}

export interface QuickAccount {
  roleName: string;
  role: UserRole;
  email: string;
  password: string;
  subtitle: string;
}
