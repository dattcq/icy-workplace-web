import type { Profile, UserRole } from "@/types/database";

export interface StaffFilter {
  role?: UserRole | "ALL";
  search?: string;
  status?: "ACTIVE" | "INACTIVE" | "ALL";
}

export interface StaffSummaryMetrics {
  totalStaff: number;
  totalAdmin: number;
  totalOffline: number;
  totalOnline: number;
}
