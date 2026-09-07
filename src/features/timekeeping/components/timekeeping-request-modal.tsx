"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { FileText, Send, Clock, Calendar, AlertCircle } from "lucide-react";
import { submitTimekeepingRequestServer } from "../actions/timekeeping-actions";

interface TimekeepingRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function TimekeepingRequestModal({
  isOpen,
  onClose,
  onSuccess,
}: TimekeepingRequestModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestType, setRequestType] = useState<string>("FORGOT_CHECKOUT");
  const [targetDate, setTargetDate] = useState<string>(
    new Date().toISOString().slice(0, 10)
  );
  const [requestedCheckIn, setRequestedCheckIn] = useState<string>("08:30");
  const [requestedCheckOut, setRequestedCheckOut] = useState<string>("17:30");
  const [reason, setReason] = useState<string>("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!reason.trim() || reason.trim().length < 5) {
      toast.error("Vui lòng ghi rõ lý do giải trình (tối thiểu 5 ký tự).");
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("requestType", requestType);
      formData.append("targetDate", targetDate);
      if (requestType === "FORGOT_CHECKIN" || requestType === "WRONG_TIME") {
        formData.append("requestedCheckIn", requestedCheckIn);
      }
      if (requestType === "FORGOT_CHECKOUT" || requestType === "WRONG_TIME") {
        formData.append("requestedCheckOut", requestedCheckOut);
      }
      formData.append("reason", reason);

      const result = await submitTimekeepingRequestServer(formData);

      if (result.success) {
        toast.success(result.message);
        setReason("");
        onClose();
        if (onSuccess) onSuccess();
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error("Đã xảy ra lỗi khi gửi yêu cầu. Vui lòng thử lại.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md bg-white dark:bg-[#1C1C1C] border border-gray-200 dark:border-[#2C2C2C] text-gray-900 dark:text-white p-6 rounded-3xl">
        <DialogHeader>
          <div className="flex items-center gap-2 text-[#694E96] dark:text-[#A78EC6]">
            <FileText className="w-5 h-5" />
            <DialogTitle className="text-lg font-bold">
              Gửi Đơn Giải Trình Ca Làm Việc
            </DialogTitle>
          </div>
          <DialogDescription className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Gửi giải trình khi gặp sự cố quên chấm công, sai giờ hoặc sự cố kỹ thuật để Quản trị viên duyệt lại tổng giờ làm.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {/* Loại Sự Cố */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              Loại sự cố / Yêu cầu
            </label>
            <select
              value={requestType}
              onChange={(e) => setRequestType(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-[#2E2E34] bg-gray-50 dark:bg-[#141418] text-xs sm:text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#694E96]"
            >
              <option value="FORGOT_CHECKOUT">Quên bấm Tan ca (Check-out)</option>
              <option value="FORGOT_CHECKIN">Quên bấm Vào ca (Check-in)</option>
              <option value="WRONG_TIME">Thời gian ghi nhận không chính xác</option>
              <option value="OTHER">Lý do phát sinh khác</option>
            </select>
          </div>

          {/* Ngày Làm Việc */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#F5BA41]" />
              <span>Ngày cần điều chỉnh</span>
            </label>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              required
              className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-[#2E2E34] bg-gray-50 dark:bg-[#141418] text-xs sm:text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#694E96]"
            />
          </div>

          {/* Mốc Giờ Đề Xuất */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-emerald-600" />
                <span>Giờ vào đề xuất</span>
              </label>
              <input
                type="time"
                value={requestedCheckIn}
                onChange={(e) => setRequestedCheckIn(e.target.value)}
                disabled={requestType === "FORGOT_CHECKOUT"}
                className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-[#2E2E34] bg-gray-50 dark:bg-[#141418] text-xs sm:text-sm text-gray-900 dark:text-white disabled:opacity-50"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-blue-600" />
                <span>Giờ tan đề xuất</span>
              </label>
              <input
                type="time"
                value={requestedCheckOut}
                onChange={(e) => setRequestedCheckOut(e.target.value)}
                disabled={requestType === "FORGOT_CHECKIN"}
                className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-[#2E2E34] bg-gray-50 dark:bg-[#141418] text-xs sm:text-sm text-gray-900 dark:text-white disabled:opacity-50"
              />
            </div>
          </div>

          {/* Lý do cụ thể */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              Lý do giải trình cụ thể *
            </label>
            <textarea
              rows={3}
              placeholder="Ghi rõ lý do (ví dụ: Quên check-out do ở lại tăng ca họp dự án cùng nhóm, điện thoại hết pin...)"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
              className="w-full p-3 rounded-xl border border-gray-200 dark:border-[#2E2E34] bg-gray-50 dark:bg-[#141418] text-xs sm:text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#694E96]"
            />
          </div>

          <DialogFooter className="pt-2 flex flex-row items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl text-xs h-10 px-4"
            >
              Hủy Bỏ
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-[#694E96] hover:bg-[#543C7A] text-white text-xs h-10 px-5 flex items-center gap-1.5"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Nộp Đơn Giải Trình</span>
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
