"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Profile } from "@/types/database";
import { cn } from "@/lib/utils";
import {
  Clock,
  Users,
  LayoutDashboard,
  ShieldCheck,
  Video,
  FileSpreadsheet,
} from "lucide-react";

interface SidebarProps {
  profile: Profile | null;
}

export function DesktopSidebar({ profile }: SidebarProps) {
  const pathname = usePathname();
  const role = profile?.role || "STAFF_OFFLINE";

  const adminNav = [
    {
      title: "Quản Lý Chấm Công",
      href: "/admin/timekeeping",
      icon: Clock,
      description: "Giám sát & duyệt giải trình",
    },
    {
      title: "Danh Sách Nhân Sự",
      href: "/admin/staff",
      icon: Users,
      description: "Phân quyền & cấu hình lương",
    },
  ];

  const staffOfflineNav = [
    {
      title: "Điểm Danh Ca Làm",
      href: "/staff/offline/timekeeping",
      icon: Clock,
      description: "Ghi nhận vào ca, nghỉ trưa & tan ca",
    },
  ];

  const staffOnlineNav = [
    {
      title: "Bảng Điều Khiển",
      href: "/staff/online/dashboard",
      icon: LayoutDashboard,
      description: "Chỉ tiêu & báo cáo video KPI",
    },
  ];

  const currentNav =
    role === "ADMIN"
      ? adminNav
      : role === "STAFF_ONLINE"
      ? staffOnlineNav
      : staffOfflineNav;

  return (
    <aside className="hidden md:flex flex-col w-64 border-r border-gray-200 dark:border-[#2C2C2C] bg-white dark:bg-[#181818] p-4 min-h-[calc(100vh-3.5rem)]">
      <div className="space-y-1">
        <p className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider px-3 mb-2">
          {role === "ADMIN" ? "Cổng Quản Trị" : "Chức Năng Chính"}
        </p>

        {currentNav.map((item) => {
          const Icon = item.icon;
          const isActive = pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-start gap-3 px-3 py-2.5 rounded-xl transition duration-150 text-sm font-medium",
                isActive
                  ? "bg-[#694E96] text-white shadow-sm"
                  : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#222222]"
              )}
            >
              <Icon
                className={cn(
                  "w-4 h-4 mt-0.5 shrink-0",
                  isActive ? "text-white" : "text-gray-400"
                )}
              />
              <div className="flex flex-col">
                <span className="leading-tight">{item.title}</span>
                <span
                  className={cn(
                    "text-[11px] mt-0.5",
                    isActive ? "text-white/80" : "text-gray-400"
                  )}
                >
                  {item.description}
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Info Box */}
      <div className="mt-auto pt-4 border-t border-gray-100 dark:border-[#2A2A2A]">
        <div className="p-3 rounded-xl bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-[#2A2A2A]">
          <p className="text-[11px] font-semibold text-gray-700 dark:text-gray-300">
            ICYCUBE v1.0
          </p>
          <p className="text-[10px] text-gray-400 mt-0.5">
            Quản trị nhân sự & chấm công
          </p>
        </div>
      </div>
    </aside>
  );
}
