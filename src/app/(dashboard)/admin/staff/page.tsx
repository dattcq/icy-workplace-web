import { getCurrentUser } from "@/app/actions/auth";
import { Users, ShieldCheck, CheckCircle2 } from "lucide-react";

export default async function AdminStaffPage() {
  const { profile } = await getCurrentUser();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-gray-200 dark:border-[#2C2C2C]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
              Quản Lý Danh Sách Nhân Sự
            </h1>
            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-[#694E96] text-white">
              Admin
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
            Cấu hình phân quyền vai trò (Admin, NV Offline, NV Online) và mức lương theo giờ
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-200 dark:border-[#2C2C2C] p-6 shadow-sm space-y-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-[#F3EEF8] dark:bg-[#2A1F3D] text-[#694E96] dark:text-[#A78EC6]">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
              Phân Hệ Quản Lý Nhân Sự
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              Cổng quản trị nhân sự và cấu hình mức lương (`hourly_rate`) sẽ được xây dựng chi tiết ở <strong>Step 6</strong>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
