import { getCurrentUser } from "@/features/auth/actions/auth-actions";
import { StaffListTable } from "@/features/staff/components/staff-list-table";
import { Users } from "lucide-react";

export default async function AdminStaffPage() {
  const { profile } = await getCurrentUser();

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-gray-200 dark:border-[#2C2C2C]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
              Quản Lý Danh Sách Nhân Sự
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#694E96] text-white">
              Cổng Quản Trị
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
            Quản lý hồ sơ nhân viên, phân quyền vai trò hệ thống và cấu hình mức lương theo giờ
          </p>
        </div>
      </div>

      {/* Staff Management Table */}
      <StaffListTable currentAdminProfile={profile} />
    </div>
  );
}
