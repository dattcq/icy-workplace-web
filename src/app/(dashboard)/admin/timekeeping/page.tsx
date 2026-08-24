import { getCurrentUser } from "@/app/actions/auth";
import { Clock, ShieldCheck, CheckCircle2, ArrowRight } from "lucide-react";
import Link from "next/link";

export default async function AdminTimekeepingPage() {
  const { profile } = await getCurrentUser();

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-gray-200 dark:border-[#2C2C2C]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
              Quản Lý & Duyệt Chấm Công
            </h1>
            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-[#694E96] text-white">
              Admin
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
            Giám sát thời gian thực ca làm việc của toàn bộ nhân viên Offline
          </p>
        </div>
      </div>

      {/* Status Card */}
      <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-200 dark:border-[#2C2C2C] p-6 shadow-sm space-y-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-[#F3EEF8] dark:bg-[#2A1F3D] text-[#694E96] dark:text-[#A78EC6]">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
              Xác thực & Phân quyền Admin: Thành công!
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              Bạn đang đăng nhập bằng tài khoản Quản trị viên:{" "}
              <strong className="text-gray-800 dark:text-gray-200 font-medium">
                {profile?.email} ({profile?.full_name})
              </strong>
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-[#2A2A2A] text-xs sm:text-sm text-gray-600 dark:text-gray-400 space-y-2">
          <p className="font-semibold text-gray-800 dark:text-gray-200">
            📌 Trạng thái Step 4 hoàn tất:
          </p>
          <ul className="list-disc list-inside space-y-1 text-xs">
            <li>Session cookie & Supabase Auth SSR hoạt động chuẩn xác.</li>
            <li>Middleware đã chặn toàn bộ truy cập không phải Admin vào trang này.</li>
            <li>Màn hình Dashboard chi tiết cho Admin sẽ được hoàn thiện ở <strong>Step 6</strong>.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
