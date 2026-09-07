"use client";

import { useState, useMemo } from "react";
import type { Timekeeping, TimekeepingStatus } from "@/types/database";
import { History, Search, Filter, X, RotateCcw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { formatTimeVN } from "../utils/time-format";

interface TimekeepingHistoryWidgetProps {
  history: Timekeeping[];
  todayIso: string;
  checkInTime: string | null;
}

export function TimekeepingHistoryWidget({
  history,
  todayIso,
  checkInTime,
}: TimekeepingHistoryWidgetProps) {
  const [searchDate, setSearchDate] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<TimekeepingStatus | "ALL">("ALL");

  const getHistoryStatusBadge = (status: TimekeepingStatus) => {
    switch (status) {
      case "VALID":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40">
            Hợp lệ
          </span>
        );
      case "PENDING_APPROVAL":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40">
            Chờ duyệt
          </span>
        );
      case "RESOLVED":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800/40">
            Đã duyệt
          </span>
        );
      case "REJECTED":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800/40">
            Từ chối
          </span>
        );
    }
  };

  // Định dạng tổng thời gian làm việc: nếu dưới 1 phút hiển thị 0h, không để "Đang tính..."
  const formatWorkDuration = (item: Timekeeping, isToday: boolean) => {
    if (item.check_out_at) {
      if (item.total_work_minutes > 0) {
        return `${(item.total_work_minutes / 60).toFixed(1)}h`;
      }
      return "0h";
    }

    if (isToday && checkInTime) {
      if (item.total_work_minutes > 0) {
        return `${(item.total_work_minutes / 60).toFixed(1)}h`;
      }
      return "0h";
    }

    if (item.total_work_minutes > 0) {
      return `${(item.total_work_minutes / 60).toFixed(1)}h`;
    }

    return "--";
  };

  // Lọc dữ liệu theo search date và status
  const filteredHistory = useMemo(() => {
    return history.filter((item) => {
      // Lọc theo search input
      const matchSearch =
        !searchDate.trim() ||
        item.work_date.toLowerCase().includes(searchDate.trim().toLowerCase());

      // Lọc theo trạng thái
      const matchStatus =
        selectedStatus === "ALL" || item.status === selectedStatus;

      return matchSearch && matchStatus;
    });
  }, [history, searchDate, selectedStatus]);

  // Đếm số lượng theo trạng thái
  const counts = useMemo(() => {
    return {
      ALL: history.length,
      VALID: history.filter((h) => h.status === "VALID").length,
      PENDING_APPROVAL: history.filter((h) => h.status === "PENDING_APPROVAL").length,
      RESOLVED: history.filter((h) => h.status === "RESOLVED").length,
      REJECTED: history.filter((h) => h.status === "REJECTED").length,
    };
  }, [history]);

  const hasFilterActive = searchDate.trim() !== "" || selectedStatus !== "ALL";

  return (
    <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-200 dark:border-[#2C2C2C] p-6 shadow-sm space-y-5">
      {/* Header & Tổng số */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <History className="w-4 h-4 text-[#694E96]" />
            <span>Lịch Sử Chấm Công Cá Nhân</span>
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Theo dõi chi tiết các ca làm việc, thời gian vào/tan ca và trạng thái duyệt
          </p>
        </div>
        <span className="text-xs text-gray-500 dark:text-gray-400 self-start sm:self-auto bg-gray-100 dark:bg-[#252525] px-3 py-1 rounded-full font-medium">
          Tổng cộng: <strong className="text-gray-900 dark:text-white">{history.length}</strong> ngày công
        </span>
      </div>

      {/* Toolbar: Tìm kiếm theo ngày & Bộ lọc trạng thái */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1 border-t border-gray-100 dark:border-[#262626]">
        {/* Search Input */}
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <Input
            value={searchDate}
            onChange={(e) => setSearchDate(e.target.value)}
            placeholder="Tìm theo ngày (vd: 2026-09)..."
            className="pl-9 pr-8 h-9 text-xs rounded-xl"
          />
          {searchDate && (
            <button
              onClick={() => setSearchDate("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              title="Xóa tìm kiếm"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Status Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          <span className="text-xs text-gray-400 mr-1 hidden sm:flex items-center gap-1">
            <Filter className="w-3 h-3" /> Lọc:
          </span>

          <button
            onClick={() => setSelectedStatus("ALL")}
            className={`px-2.5 py-1 rounded-xl text-xs font-medium transition shrink-0 ${
              selectedStatus === "ALL"
                ? "bg-[#694E96] text-white shadow-sm"
                : "bg-gray-100 dark:bg-[#252525] text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-[#303030]"
            }`}
          >
            Tất cả ({counts.ALL})
          </button>

          <button
            onClick={() => setSelectedStatus("VALID")}
            className={`px-2.5 py-1 rounded-xl text-xs font-medium transition shrink-0 ${
              selectedStatus === "VALID"
                ? "bg-emerald-600 text-white shadow-sm"
                : "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/40"
            }`}
          >
            Hợp lệ ({counts.VALID})
          </button>

          <button
            onClick={() => setSelectedStatus("PENDING_APPROVAL")}
            className={`px-2.5 py-1 rounded-xl text-xs font-medium transition shrink-0 ${
              selectedStatus === "PENDING_APPROVAL"
                ? "bg-amber-600 text-white shadow-sm"
                : "bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/40"
            }`}
          >
            Chờ duyệt ({counts.PENDING_APPROVAL})
          </button>

          {counts.RESOLVED > 0 && (
            <button
              onClick={() => setSelectedStatus("RESOLVED")}
              className={`px-2.5 py-1 rounded-xl text-xs font-medium transition shrink-0 ${
                selectedStatus === "RESOLVED"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/40"
              }`}
            >
              Đã duyệt ({counts.RESOLVED})
            </button>
          )}

          {counts.REJECTED > 0 && (
            <button
              onClick={() => setSelectedStatus("REJECTED")}
              className={`px-2.5 py-1 rounded-xl text-xs font-medium transition shrink-0 ${
                selectedStatus === "REJECTED"
                  ? "bg-red-600 text-white shadow-sm"
                  : "bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40"
              }`}
            >
              Từ chối ({counts.REJECTED})
            </button>
          )}

          {hasFilterActive && (
            <button
              onClick={() => {
                setSearchDate("");
                setSelectedStatus("ALL");
              }}
              className="text-xs text-gray-500 hover:text-gray-900 dark:hover:text-white px-2 py-1 flex items-center gap-1 shrink-0"
              title="Đặt lại bộ lọc"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Đặt lại</span>
            </button>
          )}
        </div>
      </div>

      {/* Bảng dữ liệu Lịch Sử */}
      <div className="overflow-x-auto rounded-xl border border-gray-100 dark:border-[#262626]">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="bg-gray-50 dark:bg-[#141414] border-b border-gray-200 dark:border-[#2C2C2C] text-gray-600 dark:text-gray-400 font-semibold">
            <tr>
              <th className="py-3 px-4">Ngày Làm Việc</th>
              <th className="py-3 px-4">Giờ Vào Ca</th>
              <th className="py-3 px-4">Nghỉ Trưa</th>
              <th className="py-3 px-4">Giờ Tan Ca</th>
              <th className="py-3 px-4">Tổng Giờ Làm</th>
              <th className="py-3 px-4 text-right">Trạng Thái</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-[#262626]">
            {filteredHistory.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-gray-500 text-xs">
                  {hasFilterActive ? (
                    <div className="flex flex-col items-center justify-center gap-2">
                      <p>Không tìm thấy ngày công nào phù hợp với bộ lọc hiện tại.</p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSearchDate("");
                          setSelectedStatus("ALL");
                        }}
                        className="h-8 text-xs rounded-xl"
                      >
                        Xóa bộ lọc để xem tất cả
                      </Button>
                    </div>
                  ) : (
                    "Chưa có bản ghi chấm công nào được lưu trữ."
                  )}
                </td>
              </tr>
            ) : (
              filteredHistory.map((item) => {
                const isToday = item.work_date === todayIso;
                const lunchStr =
                  item.lunch_start_at && item.lunch_end_at
                    ? `${formatTimeVN(item.lunch_start_at)} - ${formatTimeVN(item.lunch_end_at)}`
                    : item.lunch_start_at
                    ? `${formatTimeVN(item.lunch_start_at)} - ...`
                    : "--:--";

                return (
                  <tr
                    key={item.id}
                    className={`hover:bg-gray-50/50 dark:hover:bg-[#202020]/50 transition ${
                      isToday ? "bg-[#FEF7E8]/40 dark:bg-[#2A2312]/20 font-medium" : ""
                    }`}
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-gray-900 dark:text-white">
                          {item.work_date}
                        </span>
                        {isToday && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F5BA41] text-[#996500]">
                            Hôm nay
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-gray-700 dark:text-gray-300">
                      {formatTimeVN(item.check_in_at)}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-gray-700 dark:text-gray-300">
                      {lunchStr}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-gray-700 dark:text-gray-300">
                      {formatTimeVN(item.check_out_at)}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-gray-900 dark:text-white">
                      {formatWorkDuration(item, isToday)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {getHistoryStatusBadge(item.status)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
