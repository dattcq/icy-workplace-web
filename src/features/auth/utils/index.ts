import type { UserRole } from "@/types/database";

export function getDefaultDashboardForRole(role?: UserRole): string {
  switch (role) {
    case "ADMIN":
      return "/admin/timekeeping";
    case "STAFF_OFFLINE":
      return "/staff/offline/timekeeping";
    case "STAFF_ONLINE":
      return "/staff/online/dashboard";
    default:
      return "/login";
  }
}

export * from "./mock-data";
