import { getCurrentUser } from "@/features/auth/actions/auth-actions";
import { AdminTimekeepingTable } from "@/features/timekeeping/components/admin-timekeeping-table";
import { Clock } from "lucide-react";

export default async function AdminTimekeepingPage() {
  const { profile } = await getCurrentUser();

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-gray-200 dark:border-[#2C2C2C]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
              Giám Sát & Duyệt Chấm Công
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#694E96] text-white">
              Cổng Quản Trị
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
            Theo dõi thời gian thực hiện diện của nhân sự, xử lý giải trình ca làm và chốt công tháng
          </p>
        </div>
      </div>

      {/* Admin Timekeeping Review Table */}
      <AdminTimekeepingTable />
    </div>
  );
}
