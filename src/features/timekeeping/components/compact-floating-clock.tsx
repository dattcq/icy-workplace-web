"use client";

import { Clock, RotateCcw, ArrowUp, CheckCircle2, Coffee } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CompactFloatingClockProps {
  isVisible: boolean;
  currentTime: string;
  currentDate: string;
  shiftStatus: "NOT_STARTED" | "WORKING" | "ON_LUNCH" | "COMPLETED";
  checkInTime: string | null;
  undoSeconds: number;
  onScrollToTop: () => void;
}

export function CompactFloatingClock({
  isVisible,
  currentTime,
  currentDate,
  shiftStatus,
  checkInTime,
  undoSeconds,
  onScrollToTop,
}: CompactFloatingClockProps) {
  const formatCountdown = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  // Cấu hình theme màu sắc trực quan theo từng trạng thái ca làm
  const getStatusTheme = () => {
    switch (shiftStatus) {
      case "WORKING":
        return {
          container:
            "bg-emerald-50/95 dark:bg-[#0B2519]/95 border-emerald-300/90 dark:border-emerald-700/80 shadow-emerald-500/10",
          iconBox: "bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300",
          clockText: "text-emerald-950 dark:text-emerald-100",
          subText: "text-emerald-700/80 dark:text-emerald-400/80",
          button:
            "text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100/80 dark:hover:bg-emerald-900/50 hover:text-emerald-950 dark:hover:text-emerald-100",
        };
      case "ON_LUNCH":
        return {
          container:
            "bg-amber-50/95 dark:bg-[#281D0B]/95 border-amber-300/90 dark:border-amber-700/80 shadow-amber-500/10",
          iconBox: "bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300",
          clockText: "text-amber-950 dark:text-amber-100",
          subText: "text-amber-700/80 dark:text-amber-400/80",
          button:
            "text-amber-800 dark:text-amber-200 hover:bg-amber-100/80 dark:hover:bg-amber-900/50 hover:text-amber-950 dark:hover:text-amber-100",
        };
      case "COMPLETED":
        return {
          container:
            "bg-blue-50/95 dark:bg-[#0F1E33]/95 border-blue-300/90 dark:border-blue-700/80 shadow-blue-500/10",
          iconBox: "bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300",
          clockText: "text-blue-950 dark:text-blue-100",
          subText: "text-blue-700/80 dark:text-blue-400/80",
          button:
            "text-blue-800 dark:text-blue-200 hover:bg-blue-100/80 dark:hover:bg-blue-900/50 hover:text-blue-950 dark:hover:text-blue-100",
        };
      case "NOT_STARTED":
      default:
        return {
          container:
            "bg-white/95 dark:bg-[#1C1C24]/95 border-gray-200 dark:border-[#383848] shadow-black/5 dark:shadow-black/20",
          iconBox: "bg-gray-100 dark:bg-[#2A2A36] text-gray-600 dark:text-gray-300",
          clockText: "text-gray-900 dark:text-white",
          subText: "text-gray-400 dark:text-gray-500",
          button:
            "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#2A2A36] hover:text-gray-900 dark:hover:text-white",
        };
    }
  };

  const theme = getStatusTheme();

  const getStatusBadge = () => {
    switch (shiftStatus) {
      case "NOT_STARTED":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 flex items-center gap-1.5 whitespace-nowrap">
            <span className="w-2 h-2 rounded-full bg-gray-400" />
            <span className="hidden sm:inline">Trạng thái:</span> Chưa vào ca
          </span>
        );
      case "WORKING":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 dark:bg-emerald-900/70 text-emerald-800 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-700 flex items-center gap-1.5 whitespace-nowrap">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Đang trong ca</span>
            {checkInTime && (
              <span className="text-[11px] font-mono opacity-85 hidden md:inline">
                ({checkInTime})
              </span>
            )}
          </span>
        );
      case "ON_LUNCH":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 dark:bg-amber-900/70 text-amber-800 dark:text-amber-200 border border-amber-300 dark:border-amber-700 flex items-center gap-1.5 whitespace-nowrap">
            <Coffee className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 animate-bounce" />
            <span>Đang nghỉ trưa</span>
          </span>
        );
      case "COMPLETED":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 dark:bg-blue-900/70 text-blue-800 dark:text-blue-200 border border-blue-300 dark:border-blue-700 flex items-center gap-1.5 whitespace-nowrap">
            <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Đã chốt tan ca</span>
          </span>
        );
    }
  };

  return (
    <div
      aria-hidden={!isVisible}
      className={cn(
        "sticky top-20 z-30 transition-all duration-300 ease-out transform",
        isVisible
          ? "opacity-100 translate-y-0 pointer-events-auto mb-5 scale-100"
          : "opacity-0 -translate-y-4 pointer-events-none h-0 mb-0 overflow-hidden scale-95"
      )}
    >
      <div
        className={cn(
          "backdrop-blur-md border shadow-lg rounded-2xl p-2.5 px-4 sm:px-6 flex items-center justify-between gap-3 transition-colors duration-300",
          theme.container
        )}
      >
        {/* Left: Clock and Live Time */}
        <div className="flex items-center gap-3">
          <div className={cn("p-2 rounded-xl transition-colors duration-300", theme.iconBox)}>
            <Clock className="w-4 h-4 animate-spin-slow" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "font-mono font-extrabold text-base sm:text-lg tracking-tight transition-colors duration-300",
                  theme.clockText
                )}
              >
                {currentTime || "--:--:--"}
              </span>
              <span className={cn("hidden md:inline-block text-xs capitalize transition-colors duration-300", theme.subText)}>
                • {currentDate}
              </span>
            </div>
            <p className={cn("text-[11px] hidden sm:block transition-colors duration-300", theme.subText)}>
              Đồng hồ hệ thống GMT+7
            </p>
          </div>
        </div>

        {/* Center / Right: Status & Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Undo countdown badge if active */}
          {undoSeconds > 0 && (
            <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-100/80 dark:bg-amber-900/60 border border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-200 text-xs">
              <RotateCcw className="w-3.5 h-3.5 animate-spin-slow" />
              <span>Hoàn tác:</span>
              <strong className="font-mono">{formatCountdown(undoSeconds)}</strong>
            </div>
          )}

          {/* Current Shift Status Badge */}
          {getStatusBadge()}

          {/* Scroll back to top button */}
          <Button
            onClick={onScrollToTop}
            variant="ghost"
            size="sm"
            className={cn(
              "h-8 px-2.5 rounded-xl text-xs flex items-center gap-1 shrink-0 transition-colors duration-200",
              theme.button
            )}
            title="Cuộn về đầu trang xem bảng chấm công"
          >
            <span className="hidden sm:inline">Lên đầu</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
