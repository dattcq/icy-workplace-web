import { getCurrentUser } from "@/features/auth/actions/auth-actions";
import { TimekeepingPanel } from "@/features/timekeeping/components/timekeeping-panel";
import { DollarSign } from "lucide-react";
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
              Điểm Danh Ca Làm Việc
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FEF7E8] text-[#996500] border border-[#F5BA41]/40 dark:bg-[#2A2312] dark:text-[#F5BA41]">
              Nhân Viên Văn Phòng
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
            Ghi nhận thời gian vào ca, nghỉ trưa và tan ca làm việc hàng ngày
          </p>
        </div>

        {profile?.hourly_rate ? (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white dark:bg-[#1C1C1C] border border-gray-200 dark:border-[#2C2C2C] text-xs shadow-sm">
            <DollarSign className="w-4 h-4 text-[#F5BA41]" />
            <span className="text-gray-500 dark:text-gray-400">Mức lương giờ:</span>
            <span className="font-bold text-gray-900 dark:text-white">
              {formatVND(profile.hourly_rate)}/h
            </span>
          </div>
        ) : null}
      </div>

      {/* Real Timekeeping Panel */}
      <TimekeepingPanel profile={profile} />
    </div>
  );
}
