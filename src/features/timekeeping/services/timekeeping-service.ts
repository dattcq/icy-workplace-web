import type {
  Timekeeping,
  TimekeepingRequest,
  TimekeepingStatus,
  RequestType,
  RequestStatus,
  Profile,
} from "@/types/database";
import { isMockMode, MOCK_USERS } from "@/features/auth/utils/mock-data";
import { createClient } from "@/lib/supabase/server";
import { getTodayDateVN } from "../utils/time-format";

// ==========================================
// MOCK IN-MEMORY STORAGE (Dùng chung cho Dev Server)
// ==========================================
interface ShiftHistoryState {
  record: Timekeeping | null;
  timestamp: number;
}

const getPastDateStr = (daysAgo: number) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
};

let mockTimekeepingRecords: Timekeeping[] = [
  // Ca hôm nay của NV Offline
  {
    id: "tk-mock-001",
    user_id: "mock-offline-002",
    work_date: new Date().toISOString().slice(0, 10),
    check_in_at: null,
    lunch_start_at: null,
    lunch_end_at: null,
    check_out_at: null,
    total_work_minutes: 0,
    status: "VALID",
    is_auto_closed: false,
    notes: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  // Lịch sử các ngày trước của NV Offline
  {
    id: "tk-past-001",
    user_id: "mock-offline-002",
    work_date: getPastDateStr(1),
    check_in_at: "08:30:00",
    lunch_start_at: "12:00:00",
    lunch_end_at: "13:00:00",
    check_out_at: "17:35:00",
    total_work_minutes: 485,
    status: "VALID",
    is_auto_closed: false,
    notes: "Hoàn thành đủ chỉ tiêu giờ làm việc trong ngày.",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "tk-past-002",
    user_id: "mock-offline-002",
    work_date: getPastDateStr(2),
    check_in_at: "08:25:00",
    lunch_start_at: "12:05:00",
    lunch_end_at: "13:00:00",
    check_out_at: "17:30:00",
    total_work_minutes: 490,
    status: "VALID",
    is_auto_closed: false,
    notes: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "tk-past-003",
    user_id: "mock-offline-002",
    work_date: getPastDateStr(3),
    check_in_at: "08:45:00",
    lunch_start_at: "12:10:00",
    lunch_end_at: "13:10:00",
    check_out_at: "17:50:00",
    total_work_minutes: 485,
    status: "VALID",
    is_auto_closed: false,
    notes: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "tk-past-004",
    user_id: "mock-offline-002",
    work_date: getPastDateStr(4),
    check_in_at: "09:05:00",
    lunch_start_at: "12:00:00",
    lunch_end_at: "13:00:00",
    check_out_at: "18:05:00",
    total_work_minutes: 480,
    status: "RESOLVED",
    is_auto_closed: false,
    notes: "Đã duyệt đơn giải trình vào ca trễ do hỏng xe.",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "tk-mock-002",
    user_id: "offline-004",
    work_date: new Date().toISOString().slice(0, 10),
    check_in_at: "08:45:00",
    lunch_start_at: "12:00:00",
    lunch_end_at: "13:00:00",
    check_out_at: "17:30:00",
    total_work_minutes: 465,
    status: "VALID",
    is_auto_closed: false,
    notes: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "tk-mock-003",
    user_id: "offline-005",
    work_date: new Date().toISOString().slice(0, 10),
    check_in_at: "09:15:00",
    lunch_start_at: null,
    lunch_end_at: null,
    check_out_at: null,
    total_work_minutes: 180,
    status: "PENDING_APPROVAL",
    is_auto_closed: false,
    notes: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  // Lịch sử các ngày trước của Lê Thị Bích (offline-004)
  {
    id: "tk-bich-001",
    user_id: "offline-004",
    work_date: getPastDateStr(1),
    check_in_at: "08:30:00",
    lunch_start_at: "12:00:00",
    lunch_end_at: "13:00:00",
    check_out_at: "17:30:00",
    total_work_minutes: 480,
    status: "VALID",
    is_auto_closed: false,
    notes: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "tk-bich-002",
    user_id: "offline-004",
    work_date: getPastDateStr(2),
    check_in_at: "08:40:00",
    lunch_start_at: "12:05:00",
    lunch_end_at: "13:00:00",
    check_out_at: "17:40:00",
    total_work_minutes: 485,
    status: "VALID",
    is_auto_closed: false,
    notes: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "tk-bich-003",
    user_id: "offline-004",
    work_date: getPastDateStr(3),
    check_in_at: "08:50:00",
    lunch_start_at: "12:10:00",
    lunch_end_at: "13:10:00",
    check_out_at: "17:50:00",
    total_work_minutes: 480,
    status: "VALID",
    is_auto_closed: false,
    notes: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  // Lịch sử các ngày trước của Trần Đình Trọng (offline-005)
  {
    id: "tk-trong-001",
    user_id: "offline-005",
    work_date: getPastDateStr(1),
    check_in_at: "09:00:00",
    lunch_start_at: "12:00:00",
    lunch_end_at: "13:00:00",
    check_out_at: "18:00:00",
    total_work_minutes: 480,
    status: "VALID",
    is_auto_closed: false,
    notes: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "tk-trong-002",
    user_id: "offline-005",
    work_date: getPastDateStr(2),
    check_in_at: "09:10:00",
    lunch_start_at: "12:00:00",
    lunch_end_at: "13:00:00",
    check_out_at: "18:00:00",
    total_work_minutes: 470,
    status: "VALID",
    is_auto_closed: false,
    notes: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "tk-trong-003",
    user_id: "offline-005",
    work_date: getPastDateStr(4),
    check_in_at: "08:30:00",
    lunch_start_at: "12:00:00",
    lunch_end_at: "13:00:00",
    check_out_at: "17:30:00",
    total_work_minutes: 480,
    status: "VALID",
    is_auto_closed: false,
    notes: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];


let mockTimekeepingRequests: (TimekeepingRequest & { user_full_name: string; user_email: string })[] = [
  {
    id: "req-mock-001",
    timekeeping_id: "tk-mock-003",
    user_id: "offline-005",
    user_full_name: "Trần Đình Trọng",
    user_email: "trong.tran@icy.vn",
    request_type: "FORGOT_CHECKOUT",
    target_date: new Date().toISOString().slice(0, 10),
    requested_check_in: "09:00:00",
    requested_lunch_start: "12:00:00",
    requested_lunch_end: "13:00:00",
    requested_check_out: "18:00:00",
    reason: "Quên bấm nút tan ca khi về muộn do họp dự án.",
    admin_note: null,
    status: "PENDING",
    reviewed_by: null,
    reviewed_at: null,
    created_at: new Date().toISOString(),
  },
];

// Lưu lịch sử để phục vụ Hoàn tác (Undo trong 5 phút)
const undoStackMap = new Map<string, ShiftHistoryState>();

// Helper tính phút làm việc
function calculateMinutesBetween(startStr: string, endStr: string): number {
  const [h1, m1] = startStr.split(":").map(Number);
  const [h2, m2] = endStr.split(":").map(Number);
  return (h2 * 60 + m2) - (h1 * 60 + m1);
}

export const TimekeepingService = {
  // 1. Lấy bản ghi chấm công hôm nay của nhân viên
  async getTodayTimekeeping(userId: string): Promise<Timekeeping | null> {
    const todayStr = new Date().toISOString().slice(0, 10);

    if (isMockMode()) {
      let record = mockTimekeepingRecords.find(
        (r) => r.user_id === userId && r.work_date === todayStr
      );
      if (!record) {
        record = {
          id: `tk-${Date.now()}`,
          user_id: userId,
          work_date: todayStr,
          check_in_at: null,
          lunch_start_at: null,
          lunch_end_at: null,
          check_out_at: null,
          total_work_minutes: 0,
          status: "VALID",
          is_auto_closed: false,
          notes: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        mockTimekeepingRecords.push(record);
      }
      return record;
    }

    const supabase = await createClient();
    const { data } = await supabase
      .from("timekeeping")
      .select("*")
      .eq("user_id", userId)
      .eq("work_date", todayStr)
      .maybeSingle();

    return data as Timekeeping | null;
  },

  // 2. Thực hiện hành động vào ca, nghỉ trưa, tan ca
  async recordShiftAction(
    userId: string,
    action: "CHECK_IN" | "LUNCH_START" | "LUNCH_END" | "CHECK_OUT",
    timeStr: string
  ): Promise<{ success: boolean; record: Timekeeping; message: string }> {
    const todayStr = getTodayDateVN();
    const now = Date.now();

    if (isMockMode()) {
      let record = mockTimekeepingRecords.find(
        (r) => r.user_id === userId && r.work_date === todayStr
      );

      // Lưu trạng thái trước đó vào Undo Stack (nếu chưa có bản ghi thì lưu null)
      undoStackMap.set(userId, {
        record: record ? { ...record } : null,
        timestamp: now,
      });

      if (!record) {
        record = {
          id: `tk-${now}`,
          user_id: userId,
          work_date: todayStr,
          check_in_at: null,
          lunch_start_at: null,
          lunch_end_at: null,
          check_out_at: null,
          total_work_minutes: 0,
          status: "VALID",
          is_auto_closed: false,
          notes: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        mockTimekeepingRecords.push(record);
      }

      let message = "";
      if (action === "CHECK_IN") {
        record.check_in_at = timeStr;
        message = `Đã ghi nhận vào ca làm việc lúc ${timeStr}`;
      } else if (action === "LUNCH_START") {
        record.lunch_start_at = timeStr;
        message = `Đã ghi nhận bắt đầu nghỉ trưa lúc ${timeStr}`;
      } else if (action === "LUNCH_END") {
        record.lunch_end_at = timeStr;
        message = `Đã ghi nhận kết thúc nghỉ trưa lúc ${timeStr}`;
      } else if (action === "CHECK_OUT") {
        record.check_out_at = timeStr;
        // Tính tổng thời gian
        let total = 0;
        if (record.check_in_at) {
          if (record.lunch_start_at && record.lunch_end_at) {
            const morning = calculateMinutesBetween(record.check_in_at, record.lunch_start_at);
            const afternoon = calculateMinutesBetween(record.lunch_end_at, timeStr);
            total = Math.max(0, morning) + Math.max(0, afternoon);
          } else {
            total = Math.max(0, calculateMinutesBetween(record.check_in_at, timeStr));
          }
        }
        record.total_work_minutes = total;
        message = `Đã ghi nhận tan ca lúc ${timeStr}. Tổng thời gian làm: ${Math.round(total / 60 * 10) / 10} giờ.`;
      }

      record.updated_at = new Date().toISOString();
      return { success: true, record: { ...record }, message };
    }

    // SUPABASE MODE
    const supabase = await createClient();
    const nowIso = new Date().toISOString();
    const displayTime = new Date().toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Ho_Chi_Minh",
    });

    // 1. Kiểm tra bản ghi chấm công ngày hôm nay của user trên Supabase
    const { data: existingData } = await (supabase.from("timekeeping") as any)
      .select("*")
      .eq("user_id", userId)
      .eq("work_date", todayStr)
      .maybeSingle();

    const existingRecord = existingData as Timekeeping | null;

    // Lưu trạng thái trước đó vào Undo Stack
    undoStackMap.set(userId, {
      record: existingRecord ? { ...existingRecord } : null,
      timestamp: now,
    });

    const updatePayload: Record<string, any> = {
      updated_at: nowIso,
    };

    let message = "Ghi nhận chấm công thành công";
    if (action === "CHECK_IN") {
      updatePayload.check_in_at = nowIso;
      message = `Đã ghi nhận vào ca làm việc lúc ${displayTime}`;
    } else if (action === "LUNCH_START") {
      updatePayload.lunch_start_at = nowIso;
      message = `Đã ghi nhận bắt đầu nghỉ trưa lúc ${displayTime}`;
    } else if (action === "LUNCH_END") {
      updatePayload.lunch_end_at = nowIso;
      message = `Đã ghi nhận kết thúc nghỉ trưa lúc ${displayTime}`;
    } else if (action === "CHECK_OUT") {
      updatePayload.check_out_at = nowIso;

      const checkInIso = existingRecord?.check_in_at;
      const lunchStartIso = existingRecord?.lunch_start_at;
      const lunchEndIso = existingRecord?.lunch_end_at;

      let totalMinutes = 0;
      if (checkInIso) {
        const inMs = new Date(checkInIso).getTime();
        const outMs = new Date(nowIso).getTime();

        if (lunchStartIso && lunchEndIso) {
          const lStartMs = new Date(lunchStartIso).getTime();
          const lEndMs = new Date(lunchEndIso).getTime();
          const morning = Math.max(0, lStartMs - inMs);
          const afternoon = Math.max(0, outMs - lEndMs);
          totalMinutes = Math.round((morning + afternoon) / 60000);
        } else {
          totalMinutes = Math.max(0, Math.round((outMs - inMs) / 60000));
        }
      }
      updatePayload.total_work_minutes = totalMinutes;
      message = `Đã ghi nhận tan ca lúc ${displayTime}. Tổng thời gian làm: ${(totalMinutes / 60).toFixed(1)} giờ.`;
    }

    let resultRecord: Timekeeping;
    if (existingRecord) {
      // Đã có bản ghi ngày hôm nay -> Cập nhật trực tiếp theo id (tránh lỗi duplicate key)
      const { data, error } = await (supabase.from("timekeeping") as any)
        .update(updatePayload)
        .eq("id", existingRecord.id)
        .select()
        .single();

      if (error) throw error;
      resultRecord = data as Timekeeping;
    } else {
      // Chưa có bản ghi ngày hôm nay -> Tạo mới
      const { data, error } = await (supabase.from("timekeeping") as any)
        .insert({
          user_id: userId,
          work_date: todayStr,
          status: "VALID",
          ...updatePayload,
        })
        .select()
        .single();

      if (error) throw error;
      resultRecord = data as Timekeeping;
    }

    return {
      success: true,
      record: resultRecord,
      message,
    };
  },

  // 3. Hoàn tác hành động (Undo trong 2 phút = 120.000ms)
  async undoShiftAction(userId: string): Promise<{ success: boolean; record: Timekeeping | null; message: string }> {
    const previous = undoStackMap.get(userId);
    if (!previous) {
      return { success: false, record: null, message: "Không tìm thấy thao tác nào để hoàn tác." };
    }

    const elapsedSeconds = (Date.now() - previous.timestamp) / 1000;
    if (elapsedSeconds > 120) {
      undoStackMap.delete(userId);
      return { success: false, record: null, message: "Đã quá thời hạn 2 phút cho phép hoàn tác." };
    }

    const todayStr = getTodayDateVN();

    if (isMockMode()) {
      if (previous.record === null) {
        const idx = mockTimekeepingRecords.findIndex(
          (r) => r.user_id === userId && r.work_date === todayStr
        );
        if (idx !== -1) {
          mockTimekeepingRecords.splice(idx, 1);
        }
      } else {
        const idx = mockTimekeepingRecords.findIndex(
          (r) => r.id === previous.record!.id || (r.user_id === userId && r.work_date === previous.record!.work_date)
        );
        if (idx !== -1) {
          mockTimekeepingRecords[idx] = { ...previous.record };
        }
      }
      undoStackMap.delete(userId);
      return {
        success: true,
        record: previous.record,
        message: "Đã hoàn tác thao tác thành công về trạng thái trước đó.",
      };
    }

    // Supabase Mode
    const supabase = await createClient();
    if (previous.record) {
      // Khôi phục lại bản ghi trước đó
      const { data, error } = await (supabase.from("timekeeping") as any)
        .update({
          check_in_at: previous.record.check_in_at,
          lunch_start_at: previous.record.lunch_start_at,
          lunch_end_at: previous.record.lunch_end_at,
          check_out_at: previous.record.check_out_at,
          total_work_minutes: previous.record.total_work_minutes,
          status: previous.record.status,
          updated_at: new Date().toISOString(),
        })
        .eq("id", previous.record.id)
        .select()
        .single();

      if (error) throw error;
      undoStackMap.delete(userId);
      return {
        success: true,
        record: data as Timekeeping,
        message: "Đã hoàn tác thao tác thành công về trạng thái trước đó.",
      };
    } else {
      // Thao tác bị hoàn tác là CHECK_IN đầu tiên -> Xóa bản ghi đã tạo ngày hôm nay
      await (supabase.from("timekeeping") as any)
        .delete()
        .eq("user_id", userId)
        .eq("work_date", todayStr);

      undoStackMap.delete(userId);
      return {
        success: true,
        record: null,
        message: "Đã hoàn tác hành động vào ca làm việc.",
      };
    }
  },

  // 4. Lấy trạng thái Undo hiện tại (Tối đa 120s)
  getUndoState(userId: string): { canUndo: boolean; remainingSeconds: number } {
    const previous = undoStackMap.get(userId);
    if (!previous) return { canUndo: false, remainingSeconds: 0 };
    const elapsedSeconds = Math.floor((Date.now() - previous.timestamp) / 1000);
    if (elapsedSeconds >= 120) {
      undoStackMap.delete(userId);
      return { canUndo: false, remainingSeconds: 0 };
    }
    return { canUndo: true, remainingSeconds: 120 - elapsedSeconds };
  },

  // 4.1 Lấy toàn bộ lịch sử chấm công cá nhân
  async getPersonalHistory(userId: string): Promise<Timekeeping[]> {
    if (isMockMode()) {
      return mockTimekeepingRecords
        .filter((r) => r.user_id === userId)
        .sort((a, b) => b.work_date.localeCompare(a.work_date));
    }

    const supabase = await createClient();
    const { data } = await (supabase.from("timekeeping") as any)
      .select("*")
      .eq("user_id", userId)
      .order("work_date", { ascending: false });

    return (data || []) as Timekeeping[];
  },


  // 5. Gửi đơn giải trình ca lỗi (Timekeeping Request)
  async submitRequest(payload: {
    userId: string;
    requestType: RequestType;
    targetDate: string;
    requestedCheckIn?: string;
    requestedCheckOut?: string;
    reason: string;
  }): Promise<{ success: boolean; message: string }> {
    if (isMockMode()) {
      const user = MOCK_USERS.find((u) => u.id === payload.userId);
      const newReq: (TimekeepingRequest & { user_full_name: string; user_email: string }) = {
        id: `req-${Date.now()}`,
        timekeeping_id: null,
        user_id: payload.userId,
        user_full_name: user?.profile.full_name || "Nhân viên ICY",
        user_email: user?.profile.email || "staff@icy.vn",
        request_type: payload.requestType,
        target_date: payload.targetDate,
        requested_check_in: payload.requestedCheckIn || null,
        requested_lunch_start: null,
        requested_lunch_end: null,
        requested_check_out: payload.requestedCheckOut || null,
        reason: payload.reason,
        admin_note: null,
        status: "PENDING",
        reviewed_by: null,
        reviewed_at: null,
        created_at: new Date().toISOString(),
      };
      mockTimekeepingRequests.unshift(newReq);
      return {
        success: true,
        message: "Đơn giải trình đã được gửi thành công đến Quản trị viên.",
      };
    }

    const supabase = await createClient();
    const formatReqTime = (t?: string | null) => {
      if (!t) return null;
      if (t.includes("T")) return t;
      const clean = t.trim().slice(0, 5);
      return `${payload.targetDate}T${clean}:00+07:00`;
    };

    const { error } = await (supabase.from("timekeeping_requests") as any).insert({
      user_id: payload.userId,
      request_type: payload.requestType,
      target_date: payload.targetDate,
      requested_check_in: formatReqTime(payload.requestedCheckIn),
      requested_check_out: formatReqTime(payload.requestedCheckOut),
      reason: payload.reason,
      status: "PENDING",
    });

    if (error) throw error;
    return { success: true, message: "Đơn giải trình đã được gửi thành công." };
  },

  // 6. Admin lấy danh sách yêu cầu giải trình
  async getPendingRequests(): Promise<(TimekeepingRequest & { user_full_name: string; user_email: string })[]> {
    if (isMockMode()) {
      return [...mockTimekeepingRequests];
    }

    const supabase = await createClient();
    const { data } = await (supabase.from("timekeeping_requests") as any)
      .select("*, profiles!timekeeping_requests_user_id_fkey(full_name, email)")
      .order("created_at", { ascending: false });

    return (data || []).map((item: any) => ({
      ...item,
      user_full_name: item.profiles?.full_name || "Nhân viên",
      user_email: item.profiles?.email || "",
    }));
  },

  // 7. Admin duyệt hoặc từ chối đơn giải trình
  async reviewRequest(
    requestId: string,
    adminId: string,
    status: "APPROVED" | "REJECTED",
    adminNote?: string
  ): Promise<{ success: boolean; message: string }> {
    if (isMockMode()) {
      const req = mockTimekeepingRequests.find((r) => r.id === requestId);
      if (!req) return { success: false, message: "Không tìm thấy yêu cầu này." };

      req.status = status;
      req.admin_note = adminNote || null;
      req.reviewed_by = adminId;
      req.reviewed_at = new Date().toISOString();

      // Nếu duyệt, cập nhật bản ghi ca làm việc tương ứng thành RESOLVED
      if (status === "APPROVED") {
        const targetRecord = mockTimekeepingRecords.find(
          (r) => r.user_id === req.user_id && r.work_date === req.target_date
        );
        if (targetRecord) {
          if (req.requested_check_in) targetRecord.check_in_at = req.requested_check_in;
          if (req.requested_check_out) targetRecord.check_out_at = req.requested_check_out;
          targetRecord.status = "RESOLVED";
          targetRecord.updated_at = new Date().toISOString();
        }
      }

      return {
        success: true,
        message: status === "APPROVED" ? "Đã phê duyệt đơn giải trình thành công." : "Đã từ chối đơn giải trình.",
      };
    }

    const supabase = await createClient();
    const { error } = await (supabase.from("timekeeping_requests") as any)
      .update({
        status,
        admin_note: adminNote || null,
        reviewed_by: adminId,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", requestId);

    if (error) throw error;
    return { success: true, message: "Đã cập nhật trạng thái đơn giải trình." };
  },

  // 8. Cron 23:59: Tự động đóng ca chưa checkout
  async runAutoCheckoutCron(): Promise<{ success: boolean; processedCount: number; records: string[] }> {
    const todayStr = new Date().toISOString().slice(0, 10);
    const closedUserNames: string[] = [];

    if (isMockMode()) {
      let count = 0;
      mockTimekeepingRecords.forEach((rec) => {
        if (rec.work_date === todayStr && rec.check_in_at && !rec.check_out_at) {
          rec.check_out_at = "23:59:00";
          rec.is_auto_closed = true;
          rec.status = "PENDING_APPROVAL";
          rec.notes = "Hệ thống tự động đóng ca lúc 23:59 do nhân viên quên tan ca.";
          rec.updated_at = new Date().toISOString();
          count++;
          closedUserNames.push(`Ca của User ${rec.user_id}`);
        }
      });
      return { success: true, processedCount: count, records: closedUserNames };
    }

    const supabase = await createClient();
    const { data: openRecords, error: fetchErr } = await (supabase.from("timekeeping") as any)
      .select("id, user_id")
      .eq("work_date", todayStr)
      .not("check_in_at", "is", null)
      .is("check_out_at", null);

    if (fetchErr) throw fetchErr;

    const recordsList = (openRecords as any[]) || [];
    if (recordsList.length === 0) {
      return { success: true, processedCount: 0, records: [] };
    }

    const ids = recordsList.map((r: any) => r.id);
    const { error: updateErr } = await (supabase.from("timekeeping") as any)
      .update({
        check_out_at: `${todayStr}T23:59:00+07:00`,
        is_auto_closed: true,
        status: "PENDING_APPROVAL",
        notes: "Hệ thống tự động đóng ca lúc 23:59.",
      })
      .in("id", ids);

    if (updateErr) throw updateErr;
    return { success: true, processedCount: ids.length, records: ids };
  },

  // 9. Lấy toàn bộ danh sách chấm công hỗ trợ lọc khoảng ngày (dành cho Admin)
  async getAllTimekeepingRecords(
    startDate?: string,
    endDate?: string
  ): Promise<(Timekeeping & { profile: Profile })[]> {
    if (isMockMode()) {
      let filtered = [...mockTimekeepingRecords];
      if (startDate) {
        filtered = filtered.filter((r) => r.work_date >= startDate);
      }
      if (endDate) {
        filtered = filtered.filter((r) => r.work_date <= endDate);
      }

      // Sắp xếp ngày mới nhất lên đầu
      filtered.sort((a, b) => b.work_date.localeCompare(a.work_date));

      return filtered.map((rec) => {
        const foundUser = MOCK_USERS.find((u) => u.id === rec.user_id);
        const profile: Profile = foundUser?.profile || {
          id: rec.user_id,
          email: `${rec.user_id}@icy.vn`,
          full_name: `Nhân viên (${rec.user_id})`,
          role: "STAFF_OFFLINE",
          hourly_rate: 35000,
          status: "ACTIVE",
          gender: "Nam",
          created_at: rec.created_at,
          updated_at: rec.updated_at,
        };
        return {
          ...rec,
          profile,
        };
      });
    }

    const supabase = await createClient();
    let query = (supabase.from("timekeeping") as any)
      .select("*, profile:profiles(*)")
      .order("work_date", { ascending: false });

    if (startDate) {
      query = query.gte("work_date", startDate);
    }
    if (endDate) {
      query = query.lte("work_date", endDate);
    }

    const { data, error } = await query;
    if (error || !data) {
      return [];
    }

    return data as (Timekeeping & { profile: Profile })[];
  },
};

