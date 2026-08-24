"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { loginAction } from "@/features/auth/actions/auth-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  ArrowRight,
  ShieldCheck,
  UserCheck,
  Globe,
} from "lucide-react";
import type { QuickAccount } from "../types";

const QUICK_ACCOUNTS: QuickAccount[] = [
  {
    roleName: "Admin",
    role: "ADMIN",
    email: "admin@icy.vn",
    password: "AdminPassword123!",
    subtitle: "Toàn quyền",
  },
  {
    roleName: "Offline",
    role: "STAFF_OFFLINE",
    email: "nv.offline@icy.vn",
    password: "StaffPassword123!",
    subtitle: "Chấm công",
  },
  {
    roleName: "Online",
    role: "STAFF_ONLINE",
    email: "nv.online@icy.vn",
    password: "StaffPassword123!",
    subtitle: "Khoán SP",
  },
];

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error("Vui lòng nhập đầy đủ Email và Mật khẩu.");
      return;
    }

    const formData = new FormData();
    formData.append("email", email);
    formData.append("password", password);

    startTransition(async () => {
      try {
        const result = await loginAction(null, formData);
        if (result?.error) {
          toast.error(result.error);
        } else if (result?.success && result.redirectTo) {
          toast.success("Đăng nhập thành công! Đang chuyển hướng...");
          router.push(result.redirectTo);
          router.refresh();
        }
      } catch (err: any) {
        toast.error("Đã xảy ra lỗi kết nối, vui lòng thử lại.");
      }
    });
  };

  const handleQuickFill = (acc: QuickAccount) => {
    setEmail(acc.email);
    setPassword(acc.password);
    toast.info(`Đã điền tài khoản: ${acc.roleName}`, {
      description: "Bấm 'Đăng Nhập' để truy cập.",
      duration: 2000,
    });
  };

  return (
    <div className="w-full max-w-md">
      {/* Card Container */}
      <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-200 dark:border-[#2C2C2C] shadow-sm p-6 sm:p-8 space-y-6">
        {/* Logo & Brand Header */}
        <div className="text-center space-y-3">
          <div className="relative w-20 h-20 mx-auto rounded-full p-1 bg-white dark:bg-[#141414] border-2 border-gray-100 dark:border-[#2C2C2C] shadow-sm">
            <Image
              src="/logo-light.png"
              alt="ICYCUBE Logo"
              fill
              className="object-contain p-1 rounded-full dark:hidden"
              priority
            />
            <Image
              src="/logo-dark.png"
              alt="ICYCUBE Logo"
              fill
              className="object-contain p-1 rounded-full hidden dark:block"
              priority
            />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
              ICYCUBE Workplace
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
              Hệ thống quản trị nội bộ & chấm công linh hoạt
            </p>
          </div>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-xs font-medium text-gray-700 dark:text-gray-300">
              Email đăng nhập
            </Label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                id="email"
                type="email"
                placeholder="name@icy.vn"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10 h-11 rounded-xl border-gray-200 dark:border-[#2E2E2E] dark:bg-[#141414] focus-visible:ring-[#694E96]"
                autoComplete="email"
                disabled={isPending}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="password" className="text-xs font-medium text-gray-700 dark:text-gray-300">
                Mật khẩu
              </Label>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10 pr-10 h-11 rounded-xl border-gray-200 dark:border-[#2E2E2E] dark:bg-[#141414] focus-visible:ring-[#694E96]"
                autoComplete="current-password"
                disabled={isPending}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            disabled={isPending}
            className="w-full h-11 bg-[#694E96] hover:bg-[#543C7A] text-white font-medium rounded-xl transition duration-150 shadow-sm flex items-center justify-center gap-2"
          >
            {isPending ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <span>Đăng Nhập</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </Button>
        </form>

        {/* Quick Fill Test Accounts (Classic & Minimal) */}
        <div className="pt-3 border-t border-gray-100 dark:border-[#2A2A2A]">
          <p className="text-[11px] font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider text-center mb-2.5">
            Chọn nhanh tài khoản thử nghiệm
          </p>
          <div className="grid grid-cols-3 gap-2">
            {QUICK_ACCOUNTS.map((acc) => {
              const getIcon = () => {
                switch (acc.role) {
                  case "ADMIN":
                    return <ShieldCheck className="w-3.5 h-3.5 text-[#694E96]" />;
                  case "STAFF_OFFLINE":
                    return <UserCheck className="w-3.5 h-3.5 text-[#F5BA41]" />;
                  case "STAFF_ONLINE":
                    return <Globe className="w-3.5 h-3.5 text-[#A78EC6]" />;
                }
              };

              return (
                <button
                  key={acc.role}
                  type="button"
                  onClick={() => handleQuickFill(acc)}
                  className="p-2 text-center rounded-lg border border-gray-200 dark:border-[#2E2E2E] hover:border-[#694E96] dark:hover:border-[#A78EC6] bg-gray-50 dark:bg-[#141414] transition text-left"
                >
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-gray-800 dark:text-gray-200">
                    {getIcon()}
                    <span>{acc.roleName}</span>
                  </div>
                  <p className="text-[10px] text-gray-400 mt-0.5 truncate">{acc.subtitle}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer info */}
      <p className="text-center text-xs text-gray-400 dark:text-gray-600 mt-4">
        ICYCUBE Internal Workplace &copy; 2026
      </p>
    </div>
  );
}
