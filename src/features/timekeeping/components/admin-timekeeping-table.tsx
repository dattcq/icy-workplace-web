"use client";

import { useState, useEffect } from "react";
import type { TimekeepingStatus, RequestType, RequestStatus } from "@/types/database";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Clock,
  Search,
  Filter,
  Check,
  X,
  Calendar,
  Users,
  CheckCircle2,
  AlertTriangle,
  FileText,
  MessageSquare,
} from "lucide-react";
import {
  getAllTimekeepingServer,
  getPendingRequestsServer,
  reviewRequestServer,
} from "../actions/timekeeping-actions";
import { formatTimeVN } from "../utils/time-format";

export interface AttendanceRecordItem {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  date: string; // YYYY-MM-DD
  checkInAt: string;
  lunchAt: string;
  checkOutAt: string | null;
  totalMinutes: number;
  status: TimekeepingStatus;
}

export function formatDateVN(dateStr: string): string {
  if (!dateStr) return "--/--/----";
  const parts = dateStr.split("-");
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateStr;
}

interface RequestItem {
  id: string;
  user_full_name: string;
  user_email: string;
  request_type: RequestType;
  target_date: string;
  requested_check_in?: string | null;
  requested_check_out?: string | null;
  reason: string;
  admin_note?: string | null;
  status: RequestStatus;
  created_at: string;
}

export function AdminTimekeepingTable() {
  const [activeTab, setActiveTab] = useState<"ATTENDANCE" | "REQUESTS">("ATTENDANCE");
  const [data, setData] = useState<AttendanceRecordItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  // Date Range Filter State
  const [datePreset, setDatePreset] = useState<
    "ALL" | "TODAY" | "LAST_7_DAYS" | "THIS_MONTH" | "CUSTOM"
  >("ALL");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");

  // Requests state
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [isReviewing, setIsReviewing] = useState<string | null>(null);

  // Load danh sách chấm công theo khoảng ngày
  const loadAttendance = async (start?: string, end?: string) => {
    setIsLoading(true);
    try {
      const records = await getAllTimekeepingServer(start, end);
      const mapped: AttendanceRecordItem[] = records.map((r) => {
        let lunchStr = "--:--";
        if (r.lunch_start_at && r.lunch_end_at) {
          lunchStr = `${formatTimeVN(r.lunch_start_at)} - ${formatTimeVN(r.lunch_end_at)}`;
        } else if (r.lunch_start_at) {
          lunchStr = `${formatTimeVN(r.lunch_start_at)} - ...`;
        }

        return {
          id: r.id,
          userId: r.user_id,
          fullName: r.profile?.full_name || "Nhân viên",
          email: r.profile?.email || "",
          date: r.work_date,
          checkInAt: formatTimeVN(r.check_in_at),
          lunchAt: lunchStr,
          checkOutAt: r.check_out_at ? formatTimeVN(r.check_out_at) : null,
          totalMinutes: r.total_work_minutes || 0,
          status: r.status,
        };
      });
      setData(mapped);
    } catch {
      toast.error("Không thể tải danh sách chấm công.");
    } finally {
      setIsLoading(false);
    }
  };

  // Load danh sách đơn giải trình
  const loadRequests = async () => {
    const list = await getPendingRequestsServer();
    setRequests(list);
  };

  useEffect(() => {
    loadAttendance(startDate, endDate);
    loadRequests();
  }, [startDate, endDate]);

  const handlePresetChange = (
    preset: "ALL" | "TODAY" | "LAST_7_DAYS" | "THIS_MONTH" | "CUSTOM"
  ) => {
    setDatePreset(preset);
    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10);

    if (preset === "TODAY") {
      setStartDate(todayStr);
      setEndDate(todayStr);
    } else if (preset === "LAST_7_DAYS") {
      const past7 = new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
      setStartDate(past7);
      setEndDate(todayStr);
    } else if (preset === "THIS_MONTH") {
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, "0");
      const firstDay = `${year}-${month}-01`;
      setStartDate(firstDay);
      setEndDate(todayStr);
    } else if (preset === "ALL") {
      setStartDate("");
      setEndDate("");
    }
  };

  const pendingRequestsCount = requests.filter((r) => r.status === "PENDING").length;

  const filteredData = data.filter((item) => {
    const matchesSearch =
      item.fullName.toLowerCase().includes(search.toLowerCase()) ||
      item.email.toLowerCase().includes(search.toLowerCase()) ||
      formatDateVN(item.date).includes(search);
    const matchesStatus =
      statusFilter === "ALL" || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleApprove = (id: string, name: string) => {
    setData((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: "RESOLVED" } : item
      )
    );
    toast.success(`Đã phê duyệt bản ghi chấm công của ${name}`);
  };

  const handleReject = (id: string, name: string) => {
    setData((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: "REJECTED" } : item
      )
    );
    toast.error(`Đã từ chối bản ghi chấm công của ${name}`);
  };

  // Duyệt đơn giải trình
  const handleReviewRequest = async (
    requestId: string,
    status: "APPROVED" | "REJECTED",
    name: string
  ) => {
    setIsReviewing(requestId);
    try {
      const res = await reviewRequestServer(requestId, status, "Đã được quản trị viên xử lý.");
      if (res.success) {
        toast.success(res.message);
        setRequests((prev) =>
          prev.map((r) => (r.id === requestId ? { ...r, status } : r))
        );
      } else {
        toast.error(res.message);
      }
    } catch {
      toast.error("Không thể cập nhật trạng thái đơn.");
    } finally {
      setIsReviewing(null);
    }
  };

  const getRequestTypeBadge = (type: RequestType) => {
    switch (type) {
      case "FORGOT_CHECKOUT":
        return (
          <span className="inline-flex items-center whitespace-nowrap px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40">
            Quên Check-out
          </span>
        );
      case "FORGOT_CHECKIN":
        return (
          <span className="inline-flex items-center whitespace-nowrap px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800/40">
            Quên Check-in
          </span>
        );
      case "WRONG_TIME":
        return (
          <span className="inline-flex items-center whitespace-nowrap px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-400 border border-purple-200 dark:border-purple-800/40">
            Sai mốc giờ
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center whitespace-nowrap px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
            Lý do khác
          </span>
        );
    }
  };

  const getStatusBadge = (status: TimekeepingStatus) => {
    switch (status) {
      case "VALID":
        return (
          <span className="inline-flex items-center whitespace-nowrap px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40">
            Hợp lệ
          </span>
        );
      case "PENDING_APPROVAL":
        return (
          <span className="inline-flex items-center whitespace-nowrap px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40">
            Chờ duyệt
          </span>
        );
      case "RESOLVED":
        return (
          <span className="inline-flex items-center whitespace-nowrap px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800/40">
            Đã xử lý
          </span>
        );
      case "REJECTED":
        return (
          <span className="inline-flex items-center whitespace-nowrap px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800/40">
            Từ chối
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-200 dark:border-[#2C2C2C] p-4 shadow-sm">
          <p className="text-xs text-gray-500 dark:text-gray-400">Tổng ca chấm công</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
            {filteredData.length}
          </p>
        </div>
        <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-200 dark:border-[#2C2C2C] p-4 shadow-sm">
          <p className="text-xs text-gray-500 dark:text-gray-400">Tổng giờ làm việc</p>
          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
            {(filteredData.reduce((sum, r) => sum + r.totalMinutes, 0) / 60).toFixed(1)}h
          </p>
        </div>
        <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-200 dark:border-[#2C2C2C] p-4 shadow-sm">
          <p className="text-xs text-gray-500 dark:text-gray-400">Bản ghi hợp lệ</p>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">
            {filteredData.filter((r) => r.status === "VALID" || r.status === "RESOLVED").length}
          </p>
        </div>
        <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-200 dark:border-[#2C2C2C] p-4 shadow-sm">
          <p className="text-xs text-gray-500 dark:text-gray-400">Đơn giải trình chờ duyệt</p>
          <p className="text-2xl font-bold text-[#694E96] dark:text-[#A78EC6] mt-1">
            {pendingRequestsCount}
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-200 dark:border-[#2C2C2C] pb-2">
        <button
          onClick={() => setActiveTab("ATTENDANCE")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center gap-2 ${
            activeTab === "ATTENDANCE"
              ? "bg-[#694E96] text-white shadow-sm"
              : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-[#202020]"
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Danh Sách Chấm Công Nhân Sự</span>
        </button>

        <button
          onClick={() => setActiveTab("REQUESTS")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center gap-2 ${
            activeTab === "REQUESTS"
              ? "bg-[#694E96] text-white shadow-sm"
              : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-[#202020]"
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Xét Duyệt Đơn Giải Trình</span>
          {pendingRequestsCount > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-[#F5BA41] text-[#996500]">
              {pendingRequestsCount}
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: BẢNG CHẤM CÔNG */}
      {activeTab === "ATTENDANCE" && (
        <div className="space-y-4">
          {/* Filter Bar: Date Range + Search + Status */}
          <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-200 dark:border-[#2C2C2C] p-4 shadow-sm space-y-3">
            {/* Row 1: Presets & Custom Date Pickers */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-gray-100 dark:border-[#262626]">
              {/* Presets */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-semibold text-gray-600 dark:text-gray-300 mr-1 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#694E96]" />
                  Khoảng ngày:
                </span>
                {(
                  [
                    { id: "ALL", label: "Tất cả" },
                    { id: "TODAY", label: "Hôm nay" },
                    { id: "LAST_7_DAYS", label: "7 ngày qua" },
                    { id: "THIS_MONTH", label: "Tháng này" },
                    { id: "CUSTOM", label: "Tùy chọn" },
                  ] as const
                ).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handlePresetChange(p.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                      datePreset === p.id
                        ? "bg-[#694E96] text-white shadow-xs font-semibold"
                        : "bg-gray-50 dark:bg-[#141418] text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-[#202020] border border-gray-200 dark:border-[#2E2E34]"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              {/* Custom Date Range Pickers */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="text-gray-500 dark:text-gray-400 text-[11px]">Từ ngày:</span>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => {
                      setDatePreset("CUSTOM");
                      setStartDate(e.target.value);
                    }}
                    className="h-8 px-2.5 rounded-lg border border-gray-200 dark:border-[#2E2E34] bg-gray-50/50 dark:bg-[#141418] text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#694E96]"
                  />
                </div>
                <span className="text-gray-400">-</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-gray-500 dark:text-gray-400 text-[11px]">Đến ngày:</span>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => {
                      setDatePreset("CUSTOM");
                      setEndDate(e.target.value);
                    }}
                    className="h-8 px-2.5 rounded-lg border border-gray-200 dark:border-[#2E2E34] bg-gray-50/50 dark:bg-[#141418] text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#694E96]"
                  />
                </div>
                {(startDate || endDate) && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handlePresetChange("ALL")}
                    className="h-8 px-2 text-xs text-gray-500 hover:text-gray-900 dark:hover:text-white"
                  >
                    Xóa lọc
                  </Button>
                )}
              </div>
            </div>

            {/* Row 2: Search & Status Filter */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Tìm theo tên, email hoặc ngày (dd/mm/yyyy)..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full h-9 pl-9 pr-3 rounded-xl border border-gray-200 dark:border-[#2E2E34] bg-gray-50/50 dark:bg-[#141418] text-xs text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#694E96] transition"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Filter className="w-4 h-4 text-gray-400" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="h-9 px-3 rounded-xl border border-gray-200 dark:border-[#2E2E34] bg-gray-50/50 dark:bg-[#141418] text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#694E96] transition"
                >
                  <option value="ALL">Tất cả trạng thái</option>
                  <option value="VALID">Hợp lệ</option>
                  <option value="PENDING_APPROVAL">Chờ duyệt</option>
                  <option value="RESOLVED">Đã xử lý</option>
                  <option value="REJECTED">Từ chối</option>
                </select>
              </div>
            </div>
          </div>

          {/* Attendance Table */}
          <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-200 dark:border-[#2C2C2C] overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-gray-50 dark:bg-[#141414] border-b border-gray-200 dark:border-[#2C2C2C] text-gray-600 dark:text-gray-400 font-semibold">
                  <tr>
                    <th className="py-3.5 px-4 whitespace-nowrap">Ngày Chấm Công</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Nhân Viên</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Giờ Vào Ca</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Nghỉ Trưa</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Giờ Tan Ca</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Tổng Giờ</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Trạng Thái</th>
                    <th className="py-3.5 px-4 whitespace-nowrap text-right">Thao Tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-[#262626]">
                  {filteredData.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-gray-500">
                        {isLoading
                          ? "Đang tải dữ liệu chấm công..."
                          : "Không tìm thấy bản ghi chấm công nào phù hợp với khoảng thời gian đã chọn."}
                      </td>
                    </tr>
                  ) : (
                    filteredData.map((item) => (
                      <tr
                        key={item.id}
                        className="hover:bg-gray-50/50 dark:hover:bg-[#202020]/50 transition"
                      >
                        <td className="py-3.5 px-4 whitespace-nowrap font-medium text-gray-900 dark:text-white">
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-[#694E96] dark:text-[#A78EC6]" />
                            <span className="font-mono text-xs">{formatDateVN(item.date)}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-white">
                              {item.fullName}
                            </p>
                            <p className="text-xs text-gray-400">{item.email}</p>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-gray-700 dark:text-gray-300 font-mono whitespace-nowrap">
                          {item.checkInAt}
                        </td>
                        <td className="py-3.5 px-4 text-gray-700 dark:text-gray-300 font-mono whitespace-nowrap">
                          {item.lunchAt}
                        </td>
                        <td className="py-3.5 px-4 text-gray-700 dark:text-gray-300 font-mono whitespace-nowrap">
                          {item.checkOutAt || "--:--"}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-gray-900 dark:text-white whitespace-nowrap">
                          {(item.totalMinutes / 60).toFixed(1)}h
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">{getStatusBadge(item.status)}</td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-right">
                          {item.status === "PENDING_APPROVAL" ? (
                            <div className="flex items-center justify-end gap-1.5">
                              <Button
                                size="sm"
                                onClick={() => handleApprove(item.id, item.fullName)}
                                className="h-8 px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs"
                              >
                                <Check className="w-3.5 h-3.5 mr-1" />
                                Duyệt
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleReject(item.id, item.fullName)}
                                className="h-8 px-2.5 border-red-200 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg text-xs"
                              >
                                <X className="w-3.5 h-3.5 mr-1" />
                                Từ chối
                              </Button>
                            </div>
                          ) : (
                            <span className="text-xs text-gray-400">Đã cập nhật</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DANH SÁCH ĐƠN GIẢI TRÌNH CHỜ DUYỆT */}
      {activeTab === "REQUESTS" && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-200 dark:border-[#2C2C2C] overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-gray-50 dark:bg-[#141414] border-b border-gray-200 dark:border-[#2C2C2C] text-gray-600 dark:text-gray-400 font-semibold">
                  <tr>
                    <th className="py-3.5 px-4 whitespace-nowrap">Nhân Viên Nộp</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Loại Sự Cố</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Ngày Ca Làm</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Mốc Giờ Đề Xuất</th>
                    <th className="py-3.5 px-4">Lý Do Giải Trình</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Trạng Thái</th>
                    <th className="py-3.5 px-4 whitespace-nowrap text-right">Thao Tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-[#262626]">
                  {requests.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-gray-500">
                        Hiện tại không có đơn giải trình nào cần xử lý.
                      </td>
                    </tr>
                  ) : (
                    requests.map((req) => (
                      <tr
                        key={req.id}
                        className="hover:bg-gray-50/50 dark:hover:bg-[#202020]/50 transition"
                      >
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-white">
                              {req.user_full_name}
                            </p>
                            <p className="text-xs text-gray-400">{req.user_email}</p>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">{getRequestTypeBadge(req.request_type)}</td>
                        <td className="py-3.5 px-4 font-mono text-gray-700 dark:text-gray-300 whitespace-nowrap">
                          {req.target_date}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs whitespace-nowrap">
                          {req.requested_check_in && (
                            <p className="text-emerald-600">Vào: {formatTimeVN(req.requested_check_in)}</p>
                          )}
                          {req.requested_check_out && (
                            <p className="text-blue-600">Tan: {formatTimeVN(req.requested_check_out)}</p>
                          )}
                          {!req.requested_check_in && !req.requested_check_out && "--"}
                        </td>
                        <td className="py-3.5 px-4 min-w-[200px] max-w-xs">
                          <p className="text-xs text-gray-700 dark:text-gray-300 line-clamp-2">
                            {req.reason}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {req.status === "PENDING" && (
                            <span className="inline-flex items-center whitespace-nowrap px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40">
                              Chờ duyệt
                            </span>
                          )}
                          {req.status === "APPROVED" && (
                            <span className="inline-flex items-center whitespace-nowrap px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40">
                              Đã duyệt
                            </span>
                          )}
                          {req.status === "REJECTED" && (
                            <span className="inline-flex items-center whitespace-nowrap px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800/40">
                              Từ chối
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-right">
                          {req.status === "PENDING" ? (
                            <div className="flex items-center justify-end gap-1.5">
                              <Button
                                size="sm"
                                disabled={isReviewing === req.id}
                                onClick={() =>
                                  handleReviewRequest(req.id, "APPROVED", req.user_full_name)
                                }
                                className="h-8 px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs"
                              >
                                <Check className="w-3.5 h-3.5 mr-1" />
                                Duyệt
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={isReviewing === req.id}
                                onClick={() =>
                                  handleReviewRequest(req.id, "REJECTED", req.user_full_name)
                                }
                                className="h-8 px-2.5 border-red-200 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg text-xs"
                              >
                                <X className="w-3.5 h-3.5 mr-1" />
                                Từ chối
                              </Button>
                            </div>
                          ) : (
                            <span className="text-xs text-gray-400">Đã chốt</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
