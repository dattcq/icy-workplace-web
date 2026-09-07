"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { TimekeepingService } from "../services/timekeeping-service";
import { getCurrentUser } from "@/features/auth/actions/auth-actions";
import type { RequestType, Timekeeping, Profile } from "@/types/database";

const RequestSchema = z.object({
  requestType: z.enum(["FORGOT_CHECKOUT", "FORGOT_CHECKIN", "WRONG_TIME", "OTHER"]),
  targetDate: z.string().min(10, "Ngày không hợp lệ"),
  requestedCheckIn: z.string().optional(),
  requestedCheckOut: z.string().optional(),
  reason: z.string().min(5, "Lý do giải trình phải có ít nhất 5 ký tự"),
});

export async function recordShiftActionServer(
  action: "CHECK_IN" | "LUNCH_START" | "LUNCH_END" | "CHECK_OUT",
  timeStr: string
) {
  try {
    const { user } = await getCurrentUser();
    if (!user) {
      return { success: false, message: "Phiên đăng nhập đã hết hạn." };
    }

    const result = await TimekeepingService.recordShiftAction(user.id, action, timeStr);
    revalidatePath("/staff/offline/timekeeping");
    revalidatePath("/admin/timekeeping");
    return result;
  } catch (error: any) {
    return { success: false, message: error.message || "Không thể ghi nhận chấm công." };
  }
}

export async function undoShiftActionServer(): Promise<{
  success: boolean;
  record: Timekeeping | null;
  message: string;
}> {
  try {
    const { user } = await getCurrentUser();
    if (!user) {
      return { success: false, record: null, message: "Phiên đăng nhập đã hết hạn." };
    }

    const result = await TimekeepingService.undoShiftAction(user.id);
    revalidatePath("/staff/offline/timekeeping");
    revalidatePath("/admin/timekeeping");
    return result;
  } catch (error: any) {
    return { success: false, record: null, message: error.message || "Không thể hoàn tác." };
  }
}


export async function getUndoStateServer() {
  try {
    const { user } = await getCurrentUser();
    if (!user) return { canUndo: false, remainingSeconds: 0 };
    return TimekeepingService.getUndoState(user.id);
  } catch {
    return { canUndo: false, remainingSeconds: 0 };
  }
}

export async function submitTimekeepingRequestServer(formData: FormData) {
  try {
    const { user } = await getCurrentUser();
    if (!user) {
      return { success: false, message: "Phiên đăng nhập đã hết hạn." };
    }

    const rawData = {
      requestType: formData.get("requestType") as RequestType,
      targetDate: formData.get("targetDate") as string,
      requestedCheckIn: (formData.get("requestedCheckIn") as string) || undefined,
      requestedCheckOut: (formData.get("requestedCheckOut") as string) || undefined,
      reason: formData.get("reason") as string,
    };

    const validated = RequestSchema.parse(rawData);

    const result = await TimekeepingService.submitRequest({
      userId: user.id,
      ...validated,
    });

    revalidatePath("/staff/offline/timekeeping");
    revalidatePath("/admin/timekeeping");
    return result;
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return { success: false, message: err.errors[0].message };
    }
    return { success: false, message: "Không thể gửi đơn giải trình." };
  }
}

export async function getPendingRequestsServer() {
  try {
    return await TimekeepingService.getPendingRequests();
  } catch {
    return [];
  }
}

export async function reviewRequestServer(
  requestId: string,
  status: "APPROVED" | "REJECTED",
  adminNote?: string
) {
  try {
    const { user, profile } = await getCurrentUser();
    if (!user || profile?.role !== "ADMIN") {
      return { success: false, message: "Bạn không có quyền thực hiện thao tác này." };
    }

    const result = await TimekeepingService.reviewRequest(requestId, user.id, status, adminNote);
    revalidatePath("/admin/timekeeping");
    revalidatePath("/staff/offline/timekeeping");
    return result;
  } catch (error: any) {
    return { success: false, message: error.message || "Xử lý yêu cầu thất bại." };
  }
}

export async function getPersonalHistoryServer(): Promise<Timekeeping[]> {
  try {
    const { user } = await getCurrentUser();
    if (!user) return [];
    return await TimekeepingService.getPersonalHistory(user.id);
  } catch {
    return [];
  }
}

export async function getAllTimekeepingServer(
  startDate?: string,
  endDate?: string
): Promise<(Timekeeping & { profile: Profile })[]> {
  try {
    const { user, profile } = await getCurrentUser();
    if (!user || profile?.role !== "ADMIN") {
      return [];
    }
    return await TimekeepingService.getAllTimekeepingRecords(startDate, endDate);
  } catch {
    return [];
  }
}


