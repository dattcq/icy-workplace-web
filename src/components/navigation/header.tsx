"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { logoutAction } from "@/features/auth/actions/auth-actions";
import type { Profile } from "@/types/database";
import { Button } from "@/components/ui/button";
import { LogOut, ShieldCheck, UserCheck, Globe } from "lucide-react";
import { toast } from "sonner";

interface HeaderProps {
  profile: Profile | null;
}

export function Header({ profile }: HeaderProps) {
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      toast.info("Đang đăng xuất khỏi hệ thống...");
      await logoutAction();
      window.location.href = "/login";
    } catch (error) {
      window.location.href = "/login";
    }
  };

  const getRoleBadge = (role?: string) => {
    switch (role) {
      case "ADMIN":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#694E96] text-white shadow-sm">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Quản Trị Viên</span>
          </span>
        );
      case "STAFF_OFFLINE":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FEF7E8] text-[#996500] border border-[#F5BA41]/40 dark:bg-[#2A2312] dark:text-[#F5BA41]">
            <UserCheck className="w-3.5 h-3.5 text-[#F5BA41]" />
            <span>NV Văn Phòng</span>
          </span>
        );
      case "STAFF_ONLINE":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F3EEF8] text-[#543C7A] border border-[#A78EC6]/40 dark:bg-[#20182C] dark:text-[#A78EC6]">
            <Globe className="w-3.5 h-3.5 text-[#A78EC6]" />
            <span>NV Từ Xa</span>
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white dark:bg-[#18181B] border-b border-gray-200 dark:border-[#2C2C30] px-4 sm:px-6 h-16 flex items-center justify-between shadow-sm">
      {/* Left: Brand Logo & Title */}
      <div className="flex items-center gap-3">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-full overflow-hidden border border-gray-200 dark:border-[#2E2E34] bg-white dark:bg-[#141418] flex items-center justify-center shadow-sm shrink-0">
            <Image
              src="/icycube_avatar_yellow.png"
              alt="ICYCUBE Logo"
              width={36}
              height={36}
              className="w-full h-full object-contain p-0.5"
              priority
            />
          </div>
          <div className="flex flex-col">
            <span className="text-base font-bold text-gray-900 dark:text-white tracking-tight leading-none group-hover:text-[#694E96] transition">
              ICYCUBE
            </span>
            <span className="text-[10px] text-gray-400 font-medium tracking-wider uppercase mt-0.5">
              Workplace
            </span>
          </div>
        </Link>
      </div>

      {/* Right: User Profile Info & Logout Button */}
      <div className="flex items-center gap-3 sm:gap-4">
        {profile && (
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-xs font-bold text-gray-800 dark:text-gray-200 leading-tight">
                {profile.full_name || "Người Dùng"}
              </span>
              <div className="mt-0.5">{getRoleBadge(profile.role)}</div>
            </div>

            <div className="w-9 h-9 rounded-full bg-[#694E96] text-white flex items-center justify-center font-bold text-xs shadow-sm border-2 border-white dark:border-[#2C2C30]">
              {profile.full_name?.charAt(0).toUpperCase() || "U"}
            </div>
          </div>
        )}

        <div className="h-6 w-px bg-gray-200 dark:bg-[#2C2C30] hidden sm:block" />

        <Button
          variant="ghost"
          size="sm"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="h-9 px-3 rounded-xl text-gray-600 dark:text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 dark:hover:text-red-400 transition flex items-center gap-1.5 border border-transparent hover:border-red-200 dark:hover:border-red-900/50"
          title="Đăng xuất khỏi hệ thống"
        >
          {isLoggingOut ? (
            <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline text-xs font-medium">Đăng xuất</span>
            </>
          )}
        </Button>
      </div>
    </header>
  );
}
