"use client";

import { useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { logoutAction } from "@/features/auth/actions/auth-actions";
import type { Profile } from "@/types/database";
import { Button } from "@/components/ui/button";
import { LogOut, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

interface HeaderProps {
  profile: Profile | null;
}

export function Header({ profile }: HeaderProps) {
  const [isPending, startTransition] = useTransition();

  const handleLogout = () => {
    startTransition(async () => {
      toast.info("Đang đăng xuất...");
      await logoutAction();
    });
  };

  const getRoleBadge = (role?: string) => {
    switch (role) {
      case "ADMIN":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#694E96] text-white">
            <ShieldCheck className="w-3 h-3" />
            <span>Quản Trị Viên</span>
          </span>
        );
      case "STAFF_OFFLINE":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#FEF7E8] text-[#996500] border border-[#F5BA41]/40 dark:bg-[#2A2312] dark:text-[#F5BA41]">
            <span>NV Văn Phòng</span>
          </span>
        );
      case "STAFF_ONLINE":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#F3EEF8] text-[#543C7A] border border-[#A78EC6]/40 dark:bg-[#20182C] dark:text-[#A78EC6]">
            <span>NV Từ Xa</span>
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-[#181818]/95 backdrop-blur border-b border-gray-200 dark:border-[#2C2C2C] px-4 lg:px-6 h-14 flex items-center justify-between">
      {/* Left: Brand Logo & Title */}
      <div className="flex items-center gap-2.5">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full overflow-hidden border border-gray-200 dark:border-[#2E2E2E] flex items-center justify-center bg-gray-50 dark:bg-[#141414] shrink-0">
            <Image
              src="/icycube_avatar_yellow.png"
              alt="ICYCUBE Logo"
              width={32}
              height={32}
              className="w-full h-full object-contain dark:hidden"
              priority
            />
            <Image
              src="/icycube_avatar_dark.png"
              alt="ICYCUBE Logo"
              width={32}
              height={32}
              className="w-full h-full object-contain hidden dark:block"
              priority
            />
          </div>
          <span className="text-base font-bold text-gray-900 dark:text-white tracking-tight hidden sm:inline-block">
            ICYCUBE <span className="text-xs font-normal text-gray-400">Workplace</span>
          </span>
        </Link>
      </div>

      {/* Right: User Profile Info & Logout */}
      <div className="flex items-center gap-3">
        {profile && (
          <div className="flex items-center gap-2.5 text-right">
            <div className="hidden sm:block">
              <p className="text-xs font-semibold text-gray-800 dark:text-gray-200 leading-tight">
                {profile.full_name}
              </p>
              <div className="mt-0.5">{getRoleBadge(profile.role)}</div>
            </div>

            <div className="w-8 h-8 rounded-full bg-[#694E96] text-white flex items-center justify-center font-bold text-xs shadow-sm">
              {profile.full_name?.charAt(0).toUpperCase() || "U"}
            </div>
          </div>
        )}

        <Button
          variant="ghost"
          size="icon"
          onClick={handleLogout}
          disabled={isPending}
          className="h-9 w-9 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl"
          title="Đăng xuất"
        >
          <LogOut className="w-4 h-4" />
        </Button>
      </div>
    </header>
  );
}
