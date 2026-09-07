"use client";

import { useState, useEffect } from "react";
import type { UserRole, Profile } from "@/types/database";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  UserCog,
  User,
  Phone,
  DollarSign,
  MapPin,
  Mail,
  KeyRound,
  Check,
  Activity,
  AlertTriangle,
} from "lucide-react";
import { updateStaffServer, type UpdateStaffInput } from "../actions/staff-actions";
import { normalizePhoneNumber, isValidVietnamesePhone } from "../utils/excel-helper";
import { formatVND } from "@/lib/utils";

interface EditStaffModalProps {
  isOpen: boolean;
  onClose: () => void;
  staff: Profile | null;
  onSuccess: () => void;
  existingPhones?: string[];
}

export function EditStaffModal({
  isOpen,
  onClose,
  staff,
  onSuccess,
  existingPhones = [],
}: EditStaffModalProps) {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<UserRole>("STAFF_OFFLINE");
  const [hourlyRate, setHourlyRate] = useState<number>(35000);
  const [gender, setGender] = useState("Nam");
  const [address, setAddress] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"ACTIVE" | "INACTIVE">("ACTIVE");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Khi modal mở lên hoặc staff thay đổi, nạp toàn bộ thông tin nhân sự
  useEffect(() => {
    if (staff) {
      setFullName(staff.full_name || "");
      setPhone(staff.phone || "");
      setRole(staff.role || "STAFF_OFFLINE");
      setHourlyRate(staff.hourly_rate || 0);
      setGender(staff.gender || "Nam");
      setAddress(staff.address || "");
      setEmail(staff.email || "");
      setStatus(staff.status || "ACTIVE");
    }
  }, [staff, isOpen]);

  const cleanPhone = normalizePhoneNumber(phone);
  const originalCleanPhone = staff?.phone ? normalizePhoneNumber(staff.phone) : "";
  
  // Kiểm tra trùng SĐT với các nhân sự khác (ngoại trừ chính nhân viên này)
  const isDuplicatePhone = Boolean(
    cleanPhone &&
      cleanPhone !== originalCleanPhone &&
      existingPhones
        .map((p) => normalizePhoneNumber(p))
        .filter((p) => p !== originalCleanPhone)
        .includes(cleanPhone)
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staff) return;

    if (!fullName.trim()) {
      toast.error("Vui lòng nhập Họ và Tên nhân viên.");
      return;
    }
    if (!cleanPhone) {
      toast.error("Vui lòng nhập Số điện thoại nhân viên.");
      return;
    }
    if (cleanPhone.length !== 10) {
      toast.error(`Số điện thoại phải có đúng 10 chữ số (hiện tại: ${cleanPhone.length} số).`);
      return;
    }
    if (!isValidVietnamesePhone(cleanPhone)) {
      toast.error(
        `Số điện thoại "${cleanPhone}" không hợp lệ. Vui lòng nhập đúng 10 chữ số bắt đầu bằng 0 (ví dụ: 0984123567).`
      );
      return;
    }
    if (isDuplicatePhone) {
      toast.error(`Số điện thoại ${cleanPhone} đã thuộc về nhân viên khác trong hệ thống.`);
      return;
    }

    setIsSubmitting(true);
    try {
      const updates: UpdateStaffInput = {
        full_name: fullName.trim(),
        phone: cleanPhone,
        role,
        hourly_rate: role === "STAFF_ONLINE" ? 0 : Number(hourlyRate || 0),
        gender,
        address: address.trim() || undefined,
        email: email.trim() || undefined,
        status,
      };

      const res = await updateStaffServer(staff.id, updates);
      if (res.success) {
        toast.success(`Đã cập nhật hồ sơ nhân sự "${fullName.trim()}".`);
        onSuccess();
        onClose();
      } else {
        toast.error(res.message || "Không thể cập nhật hồ sơ nhân viên.");
      }
    } catch {
      toast.error("Đã xảy ra lỗi kết nối. Vui lòng thử lại.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!staff) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg bg-white dark:bg-[#1C1C1C] border border-gray-200 dark:border-[#2C2C2C] text-gray-900 dark:text-white p-6 rounded-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2 text-[#694E96] dark:text-[#A78EC6]">
            <UserCog className="w-5 h-5" />
            <DialogTitle className="text-lg font-bold">Chỉnh Sửa Hồ Sơ Nhân Viên</DialogTitle>
          </div>
          <DialogDescription className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Điều chỉnh thông tin nhân sự, quyền hạn, mức lương và trạng thái hoạt động tài khoản.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {/* Thông tin tài khoản định danh hiện tại */}
          <div className="p-3 rounded-2xl bg-[#694E96]/5 dark:bg-[#694E96]/15 border border-[#694E96]/20 text-xs space-y-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#694E96] dark:text-[#C5B3E6] font-semibold">
                <KeyRound className="w-4 h-4" />
                <span>Tài khoản nhân sự</span>
              </div>
              <span className="text-[10px] text-gray-500 font-mono">
                ID: {staff.id.slice(0, 12)}...
              </span>
            </div>
            <p className="text-gray-600 dark:text-gray-300 text-[11px]">
              • Tên đăng nhập (Username):{" "}
              <strong className="font-mono text-gray-900 dark:text-white">
                {cleanPhone || staff.phone || staff.email}
              </strong>
            </p>
          </div>

          {/* Họ và tên (*) */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#694E96]" />
              <span>Họ và Tên (*)</span>
            </label>
            <input
              type="text"
              required
              placeholder="Ví dụ: Nguyễn Văn An"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-[#2E2E34] bg-gray-50 dark:bg-[#141418] text-xs sm:text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#694E96]"
            />
          </div>

          {/* Số điện thoại (*) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-emerald-600" />
                <span>Số Điện Thoại (*) (Dùng làm Username)</span>
              </label>
              {cleanPhone && (
                <div className="flex items-center gap-1.5 text-[11px] font-mono">
                  {isDuplicatePhone ? (
                    <span className="text-red-600 dark:text-red-400 font-semibold">
                      ⚠ Đã có trong hệ thống!
                    </span>
                  ) : cleanPhone.length === 10 ? (
                    <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                      ✓ Đủ 10 số
                    </span>
                  ) : (
                    <span className="text-amber-600 dark:text-amber-400 font-medium">
                      {cleanPhone.length}/10 số
                    </span>
                  )}
                </div>
              )}
            </div>
            <input
              type="tel"
              required
              maxLength={10}
              placeholder="Ví dụ: 0984123567 (đúng 10 chữ số)"
              value={phone}
              onChange={(e) => {
                const val = e.target.value.replace(/[^0-9]/g, "").slice(0, 10);
                setPhone(val);
              }}
              className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-[#2E2E34] bg-gray-50 dark:bg-[#141418] text-xs sm:text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#694E96] font-mono"
            />
          </div>

          {/* Vai trò */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              Phân Quyền Vai Trò
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-[#2E2E34] bg-gray-50 dark:bg-[#141418] text-xs sm:text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#694E96]"
            >
              <option value="STAFF_OFFLINE">Nhân viên Văn phòng (Chấm công theo giờ)</option>
              <option value="STAFF_ONLINE">Nhân viên Từ xa (Khoán sản phẩm KPI)</option>
              {staff.role === "ADMIN" && (
                <option value="ADMIN">Quản trị viên (Admin)</option>
              )}
            </select>
          </div>

          {/* Mức lương giờ - Chỉ hiển thị khi là NV Văn phòng */}
          {role === "STAFF_OFFLINE" ? (
            <div className="space-y-1.5 animate-in fade-in duration-200">
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-[#F5BA41]" />
                <span>Mức Lương Giờ (VNĐ/giờ)</span>
              </label>
              <input
                type="number"
                min="0"
                step="1000"
                value={hourlyRate}
                onChange={(e) => setHourlyRate(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-[#2E2E34] bg-gray-50 dark:bg-[#141418] text-xs sm:text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#694E96]"
              />
              <p className="text-[11px] text-gray-400">
                Hiển thị: <strong>{formatVND(hourlyRate)} / giờ</strong>
              </p>
            </div>
          ) : role === "STAFF_ONLINE" ? (
            <div className="p-3 rounded-xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50 text-xs text-blue-700 dark:text-blue-300">
              Nhân viên từ xa được tính theo hình thức Khoán sản phẩm KPI, không áp dụng mức lương giờ.
            </div>
          ) : null}

          {/* Giới tính & Địa chỉ */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                Giới Tính (Không bắt buộc)
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-[#2E2E34] bg-gray-50 dark:bg-[#141418] text-xs sm:text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#694E96]"
              >
                <option value="Nam">Nam</option>
                <option value="Nữ">Nữ</option>
                <option value="Khác">Khác</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-red-500" />
                <span>Địa Chỉ (Tùy chọn)</span>
              </label>
              <input
                type="text"
                placeholder="Ví dụ: Hà Nội"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-[#2E2E34] bg-gray-50 dark:bg-[#141418] text-xs sm:text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#694E96]"
              />
            </div>
          </div>

          {/* Email công việc */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-blue-500" />
              <span>Email công việc</span>
            </label>
            <input
              type="email"
              placeholder={cleanPhone ? `${cleanPhone}@icy.vn` : "Email liên hệ"}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-[#2E2E34] bg-gray-50 dark:bg-[#141418] text-xs sm:text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#694E96]"
            />
          </div>

          {/* Trạng thái hoạt động của tài khoản */}
          <div className="space-y-1.5 pt-1">
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-emerald-600" />
              <span>Trạng Thái Tài Khoản</span>
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as "ACTIVE" | "INACTIVE")}
              className={`w-full h-10 px-3 rounded-xl border text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#694E96] font-medium transition ${
                status === "ACTIVE"
                  ? "border-emerald-200 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300"
                  : "border-red-200 dark:border-red-800 bg-red-50/40 dark:bg-red-950/20 text-red-800 dark:text-red-300"
              }`}
            >
              <option value="ACTIVE">Đang hoạt động (ACTIVE)</option>
              <option value="INACTIVE">Ngừng hoạt động (INACTIVE)</option>
            </select>
            {status === "INACTIVE" && (
              <p className="text-[11px] text-red-600 dark:text-red-400 flex items-center gap-1 mt-1">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>Nhân viên bị ngừng hoạt động sẽ không thể đăng nhập và chấm công.</span>
              </p>
            )}
          </div>

          <DialogFooter className="pt-3 flex flex-row items-center justify-end gap-2 border-t border-gray-100 dark:border-[#2A2A2A]">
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
              <Check className="w-3.5 h-3.5" />
              <span>{isSubmitting ? "Đang lưu..." : "Lưu Cập Nhật"}</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
