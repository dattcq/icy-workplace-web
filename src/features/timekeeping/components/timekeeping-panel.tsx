"use client";

import { useState, useEffect, useRef } from "react";
import type { Profile, Timekeeping } from "@/types/database";
import { toast } from "sonner";
import {
  recordShiftActionServer,
  undoShiftActionServer,
  getUndoStateServer,
  getPersonalHistoryServer,
} from "../actions/timekeeping-actions";
import { TimekeepingRequestModal } from "./timekeeping-request-modal";
import { TimekeepingActionWidget } from "./timekeeping-action-widget";
import { TimekeepingHistoryWidget } from "./timekeeping-history-widget";
import { CompactFloatingClock } from "./compact-floating-clock";

import { formatTimeVN, getTodayDateVN } from "../utils/time-format";

interface TimekeepingPanelProps {
  profile: Profile | null;
  initialRecord?: Timekeeping | null;
}

export function TimekeepingPanel({ profile }: TimekeepingPanelProps) {
  const [currentTime, setCurrentTime] = useState<string>("");
  const [currentDate, setCurrentDate] = useState<string>("");
  const [shiftStatus, setShiftStatus] = useState<
    "NOT_STARTED" | "WORKING" | "ON_LUNCH" | "COMPLETED"
  >("NOT_STARTED");
  const [checkInTime, setCheckInTime] = useState<string | null>(null);
  const [lunchStartTime, setLunchStartTime] = useState<string | null>(null);
  const [lunchEndTime, setLunchEndTime] = useState<string | null>(null);
  const [checkOutTime, setCheckOutTime] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Undo 2 phút (120 giây) state
  const [undoSeconds, setUndoSeconds] = useState<number>(0);
  const [lastActionName, setLastActionName] = useState<string>("");
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Modal Giải trình state
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);

  // Lịch sử chấm công cá nhân
  const [personalHistory, setPersonalHistory] = useState<Timekeeping[]>([]);

  // State theo dõi cuộn màn hình để hiển thị widget thu nhỏ nổi
  const [isCompactClockVisible, setIsCompactClockVisible] = useState(false);
  const actionCardRef = useRef<HTMLDivElement>(null);

  const todayIso = getTodayDateVN();

  // Tải lịch sử chấm công & đồng bộ trạng thái ca hôm nay nếu có
  const loadHistory = async () => {
    try {
      const list = await getPersonalHistoryServer();
      setPersonalHistory(list);

      // Đồng bộ trạng thái từ bản ghi ngày hôm nay (nếu F5 trang)
      const todayRecord = list.find((r) => r.work_date === todayIso);
      if (todayRecord) {
        if (todayRecord.check_in_at) {
          setCheckInTime(formatTimeVN(todayRecord.check_in_at));
        }
        if (todayRecord.lunch_start_at) {
          setLunchStartTime(formatTimeVN(todayRecord.lunch_start_at));
        }
        if (todayRecord.lunch_end_at) {
          setLunchEndTime(formatTimeVN(todayRecord.lunch_end_at));
        }
        if (todayRecord.check_out_at) {
          setCheckOutTime(formatTimeVN(todayRecord.check_out_at));
        }

        if (todayRecord.check_out_at) {
          setShiftStatus("COMPLETED");
        } else if (todayRecord.lunch_start_at && !todayRecord.lunch_end_at) {
          setShiftStatus("ON_LUNCH");
        } else if (todayRecord.check_in_at) {
          setShiftStatus("WORKING");
        }
      }
    } catch {
      // Ignore network errors on unmount
    }
  };

  // Cập nhật đồng hồ thời gian thực GMT+7
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
      setCurrentDate(
        now.toLocaleDateString("vi-VN", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      );
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Kiểm tra trạng thái Undo & tải lịch sử khi mount
  useEffect(() => {
    loadHistory();
    getUndoStateServer().then((res) => {
      if (res.canUndo && res.remainingSeconds > 0) {
        setUndoSeconds(res.remainingSeconds);
        setLastActionName("Thao tác gần nhất");
      }
    });
  }, []);

  // Theo dõi vị trí cuộn trang để kích hoạt Compact Floating Clock
  useEffect(() => {
    const handleScroll = () => {
      if (actionCardRef.current) {
        const rect = actionCardRef.current.getBoundingClientRect();
        // Khi đỉnh của khối chấm công cuộn lên quá header (rect.top < 0 hoặc phần lớn thẻ đã khuất)
        setIsCompactClockVisible(rect.top < -150);
      } else {
        const scrollY = window.scrollY || document.documentElement.scrollTop;
        setIsCompactClockVisible(scrollY > 280);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Cuộn mượt về đầu trang khi bấm vào nút của widget thu nhỏ
  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Bộ đếm lùi thời gian Undo (tối đa 120s = 2 phút)
  useEffect(() => {
    if (undoSeconds > 0) {
      timerRef.current = setInterval(() => {
        setUndoSeconds((prev) => {
          if (prev <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            // Hết 2 phút hoàn tác: Tự động chốt bản ghi ngày hôm nay
            loadHistory();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [undoSeconds]);

  // Xử lý hành động điểm danh
  const handleAction = async (
    action: "CHECK_IN" | "LUNCH_START" | "LUNCH_END" | "CHECK_OUT"
  ) => {
    setIsProcessing(true);
    const nowStr = new Date().toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });

    try {
      const res = await recordShiftActionServer(action, nowStr);
      if (!res.success) {
        toast.error(res.message);
        return;
      }

      if (action === "CHECK_IN") {
        setCheckInTime(nowStr);
        setShiftStatus("WORKING");
        setLastActionName("Vào ca");
      } else if (action === "LUNCH_START") {
        setLunchStartTime(nowStr);
        setShiftStatus("ON_LUNCH");
        setLastActionName("Bắt đầu nghỉ trưa");
      } else if (action === "LUNCH_END") {
        setLunchEndTime(nowStr);
        setShiftStatus("WORKING");
        setLastActionName("Kết thúc nghỉ trưa");
      } else if (action === "CHECK_OUT") {
        setCheckOutTime(nowStr);
        setShiftStatus("COMPLETED");
        setLastActionName("Tan ca");
      }

      // Kích hoạt 2 phút Undo (120 giây)
      setUndoSeconds(120);
      toast.success(res.message);
      await loadHistory();
    } catch {
      toast.error("Không thể ghi nhận thời gian. Vui lòng thử lại.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Xử lý Hoàn tác (Undo)
  const handleUndo = async () => {
    setIsProcessing(true);
    try {
      const res = await undoShiftActionServer();
      if (res.success) {
        if (res.record) {
          setCheckInTime(
            res.record.check_in_at ? formatTimeVN(res.record.check_in_at) : null
          );
          setLunchStartTime(
            res.record.lunch_start_at ? formatTimeVN(res.record.lunch_start_at) : null
          );
          setLunchEndTime(
            res.record.lunch_end_at ? formatTimeVN(res.record.lunch_end_at) : null
          );
          setCheckOutTime(
            res.record.check_out_at ? formatTimeVN(res.record.check_out_at) : null
          );

          // Tính lại shiftStatus
          if (res.record.check_out_at) {
            setShiftStatus("COMPLETED");
          } else if (res.record.lunch_start_at && !res.record.lunch_end_at) {
            setShiftStatus("ON_LUNCH");
          } else if (res.record.check_in_at) {
            setShiftStatus("WORKING");
          } else {
            setShiftStatus("NOT_STARTED");
          }
        } else {
          // Thao tác hoàn tác là hủy hành động Vào ca
          setCheckInTime(null);
          setLunchStartTime(null);
          setLunchEndTime(null);
          setCheckOutTime(null);
          setShiftStatus("NOT_STARTED");
        }

        setUndoSeconds(0);
        toast.info(res.message);
        await loadHistory();
      } else {
        toast.error(res.message);
      }
    } catch {
      toast.error("Đã xảy ra lỗi khi hoàn tác.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Widget Đếm Thời Gian Thu Nhỏ Nổi (Hiển thị mượt mà khi cuộn xuống) */}
      <CompactFloatingClock
        isVisible={isCompactClockVisible}
        currentTime={currentTime}
        currentDate={currentDate}
        shiftStatus={shiftStatus}
        checkInTime={checkInTime}
        undoSeconds={undoSeconds}
        onScrollToTop={handleScrollToTop}
      />

      {/* 2. Khối Chấm Công Đầy Đủ (Timekeeping Action Widget) */}
      <div ref={actionCardRef}>
        <TimekeepingActionWidget
          profile={profile}
          currentTime={currentTime}
          currentDate={currentDate}
          shiftStatus={shiftStatus}
          checkInTime={checkInTime}
          lunchStartTime={lunchStartTime}
          lunchEndTime={lunchEndTime}
          checkOutTime={checkOutTime}
          isProcessing={isProcessing}
          undoSeconds={undoSeconds}
          lastActionName={lastActionName}
          onAction={handleAction}
          onUndo={handleUndo}
          onOpenRequestModal={() => setIsRequestModalOpen(true)}
        />
      </div>

      {/* 3. Khối Lịch Sử Chấm Công Cá Nhân (Timekeeping History Widget) */}
      <TimekeepingHistoryWidget
        history={personalHistory}
        todayIso={todayIso}
        checkInTime={checkInTime}
      />

      {/* 4. Modal gửi đơn giải trình */}
      <TimekeepingRequestModal
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
        onSuccess={loadHistory}
      />
    </div>
  );
}
