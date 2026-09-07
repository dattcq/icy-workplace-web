import type { Timekeeping, TimekeepingStatus, Profile } from "@/types/database";

export type ShiftActionType = "CHECK_IN" | "LUNCH_START" | "LUNCH_END" | "CHECK_OUT";

export interface TimekeepingSummary {
  todayRecord: Timekeeping | null;
  currentStatus: "NOT_STARTED" | "WORKING" | "ON_LUNCH" | "COMPLETED";
  workingMinutes: number;
}

export interface AdminTimekeepingFilter {
  date?: string;
  status?: TimekeepingStatus | "ALL";
  search?: string;
}

export interface AttendanceRecordWithUser extends Timekeeping {
  profile: Profile;
}
