"use client";

import type { Profile } from "@/types/database";
import { Button } from "@/components/ui/button";
import {
  Clock,
  LogIn,
  Coffee,
  LogOut,
  Calendar,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  FileText,
  Check,
} from "lucide-react";

interface TimekeepingActionWidgetProps {
  profile: Profile | null;
  currentTime: string;
  currentDate: string;
  shiftStatus: "NOT_STARTED" | "WORKING" | "ON_LUNCH" | "COMPLETED";
  checkInTime: string | null;
  lunchStartTime: string | null;
  lunchEndTime: string | null;
  checkOutTime: string | null;
  isProcessing: boolean;
  undoSeconds: number;
  lastActionName: string;
  onAction: (action: "CHECK_IN" | "LUNCH_START" | "LUNCH_END" | "CHECK_OUT") => void;
  onUndo: () => void;
  onOpenRequestModal: () => void;
}

export function TimekeepingActionWidget({
  profile,
  currentTime,
  currentDate,
  shiftStatus,
  checkInTime,
  lunchStartTime,
  lunchEndTime,
  checkOutTime,
  isProcessing,
  undoSeconds,
  lastActionName,
  onAction,
  onUndo,
  onOpenRequestModal,
}: TimekeepingActionWidgetProps) {
  const formatCountdown = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const getStatusBadge = () => {
    switch (shiftStatus) {
      case "NOT_STARTED":
        return (
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-gray-400" />
            Chưa vào ca
          </span>
        );
      case "WORKING":
        return (
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Đang trong ca làm việc
          </span>
        );
      case "ON_LUNCH":
        return (
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/50 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            Đang nghỉ trưa
          </span>
        );
      case "COMPLETED":
        return (
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800/50 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-blue-500" />
            Đã chốt tan ca hôm nay
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Real-time Clock Card */}
      <div className="bg-gradient-to-br from-[#1C1C24] to-[#2B2338] text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#694E96]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-gray-300 text-xs sm:text-sm">
              <Calendar className="w-4 h-4 text-[#F5BA41]" />
              <span className="capitalize">{currentDate || "Đang tải ngày..."}</span>
            </div>
            <div className="text-4xl sm:text-5xl font-extrabold tracking-tight font-mono text-white">
              {currentTime || "--:--:--"}
            </div>
            <p className="text-xs text-gray-300">
              Nhân viên: <strong className="text-white">{profile?.full_name}</strong>
            </p>
          </div>

          <div className="flex flex-col sm:flex-row md:flex-col items-start md:items-end gap-3">
            <div>{getStatusBadge()}</div>
            <p className="text-[11px] text-gray-400 text-left md:text-right max-w-xs leading-relaxed">
              Thời gian chấm công được đối chiếu theo đồng hồ chuẩn của máy chủ hệ thống.
            </p>
          </div>
        </div>
      </div>

      {/* Undo 2-Minute Countdown Banner */}
      {undoSeconds > 0 && (
        <div className="bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400">
              <RotateCcw className="w-4 h-4 animate-spin-slow" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-white">
                Vừa thực hiện: <span className="text-amber-700 dark:text-amber-400 font-bold">{lastActionName}</span>
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Bạn có thể hoàn tác nếu bấm nhầm trong vòng:{" "}
                <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                  {formatCountdown(undoSeconds)}
                </span>{" "}
                <span className="text-[11px] text-gray-400">(thời hạn 2 phút)</span>
              </p>
            </div>
          </div>

          <Button
            onClick={onUndo}
            disabled={isProcessing}
            variant="outline"
            className="rounded-xl border-amber-300 dark:border-amber-700 hover:bg-amber-100 dark:hover:bg-amber-900/40 text-amber-800 dark:text-amber-300 font-semibold text-xs h-9 px-4 flex items-center gap-1.5 shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Hoàn Tác (Undo)</span>
          </Button>
        </div>
      )}

      {/* Action Buttons Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Nút 1: Check-in */}
        <Button
          onClick={() => onAction("CHECK_IN")}
          disabled={shiftStatus !== "NOT_STARTED" || isProcessing}
          className="h-20 rounded-2xl bg-white dark:bg-[#1C1C1C] hover:bg-emerald-50 dark:hover:bg-emerald-950/20 border border-gray-200 dark:border-[#2C2C2C] text-gray-900 dark:text-white flex flex-col items-center justify-center gap-1.5 shadow-sm transition group disabled:opacity-50"
        >
          <div className="flex items-center gap-2 text-sm font-semibold group-hover:text-emerald-600">
            <LogIn className="w-5 h-5 text-emerald-600" />
            <span>Vào Ca Làm Việc</span>
          </div>
          <span className="text-[11px] text-gray-400 font-normal">
            {checkInTime ? `Đã vào lúc: ${checkInTime}` : "Bắt đầu tính giờ làm"}
          </span>
        </Button>

        {/* Nút 2: Nghỉ Trưa */}
        {(() => {
          const hasFinishedLunch = Boolean(lunchStartTime && lunchEndTime);
          const isOnLunch = shiftStatus === "ON_LUNCH";
          const canStartLunch = shiftStatus === "WORKING" && !lunchStartTime;

          let btnTitle = "Bắt Đầu Nghỉ Trưa";
          let btnSubtitle = "Tạm dừng tính giờ giữa ca";
          let isDisabled = true;

          if (hasFinishedLunch) {
            btnTitle = "Đã Nghỉ Trưa Xong";
            btnSubtitle = `Đã nghỉ: ${lunchStartTime} - ${lunchEndTime} (1 lần/ngày)`;
            isDisabled = true;
          } else if (isOnLunch) {
            btnTitle = "Kết Thúc Nghỉ Trưa";
            btnSubtitle = `Đang nghỉ từ lúc: ${lunchStartTime}`;
            isDisabled = isProcessing;
          } else if (canStartLunch) {
            btnTitle = "Bắt Đầu Nghỉ Trưa";
            btnSubtitle = "Tạm dừng tính giờ giữa ca";
            isDisabled = isProcessing;
          } else {
            isDisabled = true;
            btnSubtitle = "Chỉ khả dụng khi đang làm việc";
          }

          return (
            <Button
              onClick={() =>
                isOnLunch
                  ? onAction("LUNCH_END")
                  : onAction("LUNCH_START")
              }
              disabled={isDisabled}
              className={`h-20 rounded-2xl bg-white dark:bg-[#1C1C1C] border border-gray-200 dark:border-[#2C2C2C] text-gray-900 dark:text-white flex flex-col items-center justify-center gap-1.5 shadow-sm transition group disabled:opacity-50 ${
                hasFinishedLunch ? "bg-gray-50/70 dark:bg-[#161616]" : "hover:bg-amber-50 dark:hover:bg-amber-950/20"
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-semibold group-hover:text-amber-600">
                {hasFinishedLunch ? (
                  <Check className="w-5 h-5 text-emerald-600" />
                ) : (
                  <Coffee className="w-5 h-5 text-amber-600" />
                )}
                <span>{btnTitle}</span>
              </div>
              <span className="text-[11px] text-gray-400 font-normal">
                {btnSubtitle}
              </span>
            </Button>
          );
        })()}

        {/* Nút 3: Tan ca (Check-out) */}
        <Button
          onClick={() => onAction("CHECK_OUT")}
          disabled={shiftStatus !== "WORKING" || isProcessing}
          className="h-20 rounded-2xl bg-white dark:bg-[#1C1C1C] hover:bg-blue-50 dark:hover:bg-blue-950/20 border border-gray-200 dark:border-[#2C2C2C] text-gray-900 dark:text-white flex flex-col items-center justify-center gap-1.5 shadow-sm transition group disabled:opacity-50"
        >
          <div className="flex items-center gap-2 text-sm font-semibold group-hover:text-blue-600">
            <LogOut className="w-5 h-5 text-blue-600" />
            <span>Tan Ca Làm Việc</span>
          </div>
          <span className="text-[11px] text-gray-400 font-normal">
            {checkOutTime ? `Đã tan lúc: ${checkOutTime}` : "Chốt tổng thời gian trong ngày"}
          </span>
        </Button>
      </div>

      {/* Nhật Ký Điểm Danh Hôm Nay */}
      <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-200 dark:border-[#2C2C2C] p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#694E96]" />
            <span>Nhật Ký Điểm Danh Hôm Nay ({currentDate})</span>
          </h3>

          <Button
            onClick={onOpenRequestModal}
            variant="outline"
            className="rounded-xl border-[#694E96]/30 text-[#694E96] dark:text-[#A78EC6] hover:bg-[#694E96]/10 text-xs h-9 px-3 flex items-center gap-1.5 w-fit"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Gửi Đơn Giải Trình Ca</span>
          </Button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-[#141414] border border-gray-100 dark:border-[#262626]">
            <p className="text-[11px] text-gray-500 dark:text-gray-400">Giờ vào ca</p>
            <p className="text-base font-bold text-gray-800 dark:text-gray-200 mt-0.5 font-mono">
              {checkInTime || "--:--"}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-[#141414] border border-gray-100 dark:border-[#262626]">
            <p className="text-[11px] text-gray-500 dark:text-gray-400">Bắt đầu nghỉ trưa</p>
            <p className="text-base font-bold text-gray-800 dark:text-gray-200 mt-0.5 font-mono">
              {lunchStartTime || "--:--"}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-[#141414] border border-gray-100 dark:border-[#262626]">
            <p className="text-[11px] text-gray-500 dark:text-gray-400">Kết thúc nghỉ trưa</p>
            <p className="text-base font-bold text-gray-800 dark:text-gray-200 mt-0.5 font-mono">
              {lunchEndTime || "--:--"}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-[#141414] border border-gray-100 dark:border-[#262626]">
            <p className="text-[11px] text-gray-500 dark:text-gray-400">Giờ tan ca</p>
            <p className="text-base font-bold text-gray-800 dark:text-gray-200 mt-0.5 font-mono">
              {checkOutTime || "--:--"}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2 pt-2 text-xs text-gray-500 dark:text-gray-400 bg-gray-50/50 dark:bg-[#141414]/50 p-3 rounded-xl border border-gray-100 dark:border-[#262626]">
          <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <p>
            Sau khi bấm <strong>Tan Ca Làm Việc</strong> và hết 2 phút hoàn tác, ca làm của ngày hôm nay sẽ tự động được chốt hợp lệ và lưu vào Bảng Lịch Sử Chấm Công bên dưới.
          </p>
        </div>
      </div>
    </div>
  );
}
