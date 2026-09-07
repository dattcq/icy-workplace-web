import { getCurrentUser } from "@/features/auth/actions/auth-actions";
import { Video, CheckCircle2, Clock, Upload, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface VideoKpiItem {
  id: string;
  title: string;
  url: string;
  submittedAt: string;
  status: "APPROVED" | "PENDING";
}

const MOCK_VIDEOS: VideoKpiItem[] = [
  {
    id: "vid-01",
    title: "Video giới thiệu quy trình làm việc ICYCUBE Q3",
    url: "https://drive.google.com/...",
    submittedAt: "28/08/2026",
    status: "APPROVED",
  },
  {
    id: "vid-02",
    title: "Review sản phẩm công nghệ tháng 8",
    url: "https://drive.google.com/...",
    submittedAt: "01/09/2026",
    status: "APPROVED",
  },
  {
    id: "vid-03",
    title: "Hướng dẫn cài đặt ứng dụng nội bộ",
    url: "https://drive.google.com/...",
    submittedAt: "03/09/2026",
    status: "PENDING",
  },
];

export default async function StaffOnlineDashboardPage() {
  const { profile } = await getCurrentUser();

  const totalTarget = 5;
  const approvedCount = MOCK_VIDEOS.filter((v) => v.status === "APPROVED").length;
  const pendingCount = MOCK_VIDEOS.filter((v) => v.status === "PENDING").length;
  const progressPercent = Math.round((approvedCount / totalTarget) * 100);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-gray-200 dark:border-[#2C2C2C]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
              Bảng Theo Dõi Hiệu Suất Video
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F3EEF8] text-[#543C7A] border border-[#A78EC6]/40 dark:bg-[#20182C] dark:text-[#A78EC6]">
              Nhân Viên Từ Xa
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
            Theo dõi tiến độ hoàn thành chỉ tiêu video và nộp báo cáo sản phẩm tháng
          </p>
        </div>

        <Button className="rounded-xl bg-[#694E96] hover:bg-[#543C7A] text-white text-xs sm:text-sm flex items-center gap-2">
          <Upload className="w-4 h-4" />
          <span>Nộp Video Mới</span>
        </Button>
      </div>

      {/* KPI Progress Card */}
      <div className="bg-gradient-to-br from-[#1C1C24] to-[#20182C] text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="relative z-10 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-xs text-[#F5BA41] font-semibold uppercase tracking-wider">
                Chỉ Tiêu Khoán Tháng Này
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold mt-1 text-white">
                {approvedCount} / {totalTarget} Video Đã Duyệt
              </h2>
            </div>
            <div className="text-left sm:text-right">
              <span className="text-3xl font-extrabold text-[#F5BA41]">
                {progressPercent}%
              </span>
              <p className="text-xs text-gray-400">Tiến độ hoàn thành chỉ tiêu</p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-[#F5BA41] to-[#694E96] h-full rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <p className="text-xs text-gray-300">
            Bạn cần được phê duyệt thêm <strong>{Math.max(0, totalTarget - approvedCount)} video</strong> để đạt mức lương khoán đầy đủ trong tháng.
          </p>
        </div>
      </div>

      {/* Metrics Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-200 dark:border-[#2C2C2C] p-4 shadow-sm flex items-center gap-3">
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Đã phê duyệt</p>
            <p className="text-xl font-bold text-gray-900 dark:text-white mt-0.5">
              {approvedCount} Video
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-200 dark:border-[#2C2C2C] p-4 shadow-sm flex items-center gap-3">
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Đang chờ xét duyệt</p>
            <p className="text-xl font-bold text-gray-900 dark:text-white mt-0.5">
              {pendingCount} Video
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-200 dark:border-[#2C2C2C] p-4 shadow-sm flex items-center gap-3">
          <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600">
            <Video className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Chỉ tiêu bắt buộc</p>
            <p className="text-xl font-bold text-gray-900 dark:text-white mt-0.5">
              {totalTarget} Video / tháng
            </p>
          </div>
        </div>
      </div>

      {/* Submitted Videos Table */}
      <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-200 dark:border-[#2C2C2C] p-6 shadow-sm space-y-4">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <Video className="w-4 h-4 text-[#694E96]" />
          <span>Danh Sách Sản Phẩm Video Đã Nộp</span>
        </h3>

        <div className="divide-y divide-gray-100 dark:divide-[#262626]">
          {MOCK_VIDEOS.map((video) => (
            <div
              key={video.id}
              className="py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
            >
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  {video.title}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  Ngày gửi: {video.submittedAt}
                </p>
              </div>

              <div>
                {video.status === "APPROVED" ? (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40 flex items-center gap-1 w-fit">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Đã duyệt KPI
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40 flex items-center gap-1 w-fit">
                    <Clock className="w-3.5 h-3.5" />
                    Đang thẩm định
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
