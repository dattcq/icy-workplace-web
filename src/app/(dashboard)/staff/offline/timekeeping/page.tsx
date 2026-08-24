import { getCurrentUser } from "@/features/auth/actions/auth-actions";
import { Clock, CheckCircle2, DollarSign } from "lucide-react";
import { formatVND } from "@/lib/utils";

export default async function StaffOfflineTimekeepingPage() {
  const { profile } = await getCurrentUser();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-gray-200 dark:border-[#2C2C2C]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
              Chấm Công 3 Nút
            </h1>
            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-[#FEF7E8] text-[#996500] border border-[#F5BA41]/40 dark:bg-[#2A2312] dark:text-[#F5BA41]">
              NV Văn Phòng
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
            Ghi nhận thời gian vào ca, nghỉ trưa và tan ca làm việc
          </p>
        </div>

        {profile?.hourly_rate ? (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white dark:bg-[#1C1C1C] border border-gray-200 dark:border-[#2C2C2C] text-xs">
            <DollarSign className="w-4 h-4 text-[#F5BA41]" />
            <span className="text-gray-500">Mức lương giờ:</span>
            <span className="font-bold text-gray-900 dark:text-white">
              {formatVND(profile.hourly_rate)}/h
            </span>
          </div>
        ) : null}
      </div>

      {/* Status Card */}
      <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-200 dark:border-[#2C2C2C] p-6 shadow-sm space-y-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-[#FEF7E8] dark:bg-[#2A2312] text-[#996500] dark:text-[#F5BA41]">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
              Xác thực & Phân quyền NV Offline: Thành công!
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              Xin chào, <strong className="text-gray-800 dark:text-gray-200 font-medium">{profile?.full_name}</strong> ({profile?.email})
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-[#2A2A2A] text-xs sm:text-sm text-gray-600 dark:text-gray-400 space-y-2">
          <p className="font-semibold text-gray-800 dark:text-gray-200">
            📌 Trạng thái Step 4 hoàn tất:
          </p>
          <ul className="list-disc list-inside space-y-1 text-xs">
            <li>Tài khoản nhân viên Offline được bảo mật và điều hướng chuẩn xác.</li>
            <li>Không thể truy cập phân hệ của Admin (bị Middleware bảo vệ).</li>
            <li>Giao diện Chấm công 3 nút với Live Timer & cơ chế Undo 5 phút sẽ được lập trình ở <strong>Step 5</strong>.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
