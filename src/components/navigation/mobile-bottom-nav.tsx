"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Profile } from "@/types/database";
import { cn } from "@/lib/utils";
import { Clock, Users, LayoutDashboard } from "lucide-react";

interface MobileBottomNavProps {
  profile: Profile | null;
}

export function MobileBottomNav({ profile }: MobileBottomNavProps) {
  const pathname = usePathname();
  const role = profile?.role || "STAFF_OFFLINE";

  const adminNav = [
    {
      title: "Duyệt Giờ",
      href: "/admin/timekeeping",
      icon: Clock,
    },
    {
      title: "Nhân Sự",
      href: "/admin/staff",
      icon: Users,
    },
  ];

  const staffOfflineNav = [
    {
      title: "Chấm Công",
      href: "/staff/offline/timekeeping",
      icon: Clock,
    },
  ];

  const staffOnlineNav = [
    {
      title: "Báo Cáo KPI",
      href: "/staff/online/dashboard",
      icon: LayoutDashboard,
    },
  ];

  const currentNav =
    role === "ADMIN"
      ? adminNav
      : role === "STAFF_ONLINE"
      ? staffOnlineNav
      : staffOfflineNav;

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#181818]/95 backdrop-blur border-t border-gray-200 dark:border-[#2C2C2C] px-2 py-1.5 flex items-center justify-around">
      {currentNav.map((item) => {
        const Icon = item.icon;
        const isActive = pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-col items-center justify-center flex-1 py-1 px-2 rounded-xl transition duration-150 text-[11px] font-medium",
              isActive
                ? "text-[#694E96] dark:text-[#A78EC6] font-semibold"
                : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
            )}
          >
            <div
              className={cn(
                "p-1 rounded-lg transition",
                isActive
                  ? "bg-[#F3EEF8] dark:bg-[#2A1F3D]"
                  : "bg-transparent"
              )}
            >
              <Icon className="w-5 h-5" />
            </div>
            <span className="mt-0.5">{item.title}</span>
          </Link>
        );
      })}
    </nav>
  );
}
