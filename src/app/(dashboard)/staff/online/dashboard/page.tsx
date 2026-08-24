import { getCurrentUser } from "@/features/auth/actions/auth-actions";
import { LayoutDashboard, CheckCircle2, Video } from "lucide-react";

export default async function StaffOnlineDashboardPage() {
  const { profile } = await getCurrentUser();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-gray-200 dark:border-[#2C2C2C]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
              Bảng Điều Khiển Nhân Viên Online
            </h1>
            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-[#F3EEF8] text-[#543C7A] border border-[#A78EC6]/40 dark:bg-[#20182C] dark:text-[#A78EC6]">
              NV Từ Xa
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
            Không cần chấm công theo giờ - Làm việc khoán theo chỉ tiêu sản phẩm Video
          </p>
        </div>
      </div>

      {/* Status Card */}
      <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-200 dark:border-[#2C2C2C] p-6 shadow-sm space-y-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-[#F3EEF8] dark:bg-[#20182C] text-[#694E96] dark:text-[#A78EC6]">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
              Xác thực & Phân quyền NV Online: Thành công!
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              Xin chào, <strong className="text-gray-800 dark:text-gray-200 font-medium">{profile?.full_name}</strong> ({profile?.email})
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-[#2A2A2A] text-xs sm:text-sm text-gray-600 dark:text-gray-400 space-y-2">
          <p className="font-semibold text-gray-800 dark:text-gray-200">
            📌 Quy chế làm việc NV Online:
          </p>
          <ul className="list-disc list-inside space-y-1 text-xs">
            <li>Không tính giờ làm và không chấm công 3 nút.</li>
            <li>Hưởng lương khoán khi hoàn thành chỉ tiêu 5 Video hợp lệ / tháng.</li>
            <li>Module upload và kiểm tra trùng lặp Video KPI sẽ được xây dựng ở <strong>Giai đoạn 2</strong>.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
