"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { loginAction } from "@/features/auth/actions/auth-actions";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  UserCheck,
  Globe,
  ArrowRight,
} from "lucide-react";
import { LoginInputSchema, type QuickAccount } from "../types";

const QUICK_ACCOUNTS: QuickAccount[] = [
  {
    roleName: "Admin",
    role: "ADMIN",
    email: "0333775388",
    password: "icy.admin@666",
    subtitle: "0333775388",
  },
  {
    roleName: "NV Offline",
    role: "STAFF_OFFLINE",
    email: "nv.offline@icy.vn",
    password: "StaffPassword123!",
    subtitle: "Chấm công",
  },
  {
    roleName: "NV Online",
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
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [isPending, startTransition] = useTransition();

  const isDev = process.env.NODE_ENV === "development";

  const handleLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrors({});

    // Client-side Zod validation
    const validation = LoginInputSchema.safeParse({ email, password });
    if (!validation.success) {
      const fieldErrors = validation.error.flatten().fieldErrors;
      setErrors({
        email: fieldErrors.email?.[0],
        password: fieldErrors.password?.[0],
      });
      const firstError = fieldErrors.email?.[0] || fieldErrors.password?.[0];
      toast.error(firstError || "Vui lòng kiểm tra lại thông tin nhập.");
      return;
    }

    const formData = new FormData();
    formData.append("email", email.trim());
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
      } catch (err: unknown) {
        toast.error("Đã xảy ra lỗi kết nối máy chủ. Vui lòng thử lại sau.");
      }
    });
  };

  const handleQuickFill = (acc: QuickAccount) => {
    setEmail(acc.email);
    setPassword(acc.password);
    setErrors({});
    toast.info(`Đã chọn tài khoản: ${acc.roleName}`, {
      description: "Nhấn 'Đăng Nhập' để tiếp tục.",
      duration: 2000,
    });
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8 flex flex-col items-center justify-center min-h-screen">
      {/* Master Card Container */}
      <div className="w-full bg-white dark:bg-[#1A1A1E] rounded-3xl shadow-xl border border-gray-100 dark:border-[#2C2C30] overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[560px]">
        
        {/* Left Side: Brand Hero Panel */}
        <div className="md:col-span-5 bg-[#1C1C24] dark:bg-[#121216] text-white p-8 sm:p-10 flex flex-col justify-between items-center text-center relative overflow-hidden">
          {/* Subtle decorative glow */}
          <div className="absolute -top-16 -left-16 w-48 h-48 rounded-full bg-[#694E96]/20 blur-2xl pointer-events-none" />
          <div className="absolute -bottom-16 -right-16 w-48 h-48 rounded-full bg-[#F5BA41]/10 blur-2xl pointer-events-none" />

          {/* Top Brand Logo */}
          <div className="relative z-10 flex flex-col items-center">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full p-1.5 bg-white/5 border border-white/15 shadow-inner flex items-center justify-center overflow-hidden">
              <Image
                src="/icycube_avatar_yellow.png"
                alt="ICYCUBE Logo"
                width={100}
                height={100}
                className="w-full h-full object-contain rounded-full"
                priority
              />
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-white mt-4">
              ICYCUBE
            </h2>
            <span className="text-xs text-[#F5BA41] font-semibold tracking-wider uppercase mt-0.5">
              Workplace Management
            </span>
          </div>

          {/* Middle Description */}
          <div className="relative z-10 my-6 max-w-xs">
            <p className="text-xs sm:text-sm text-gray-300 font-normal leading-relaxed">
              Nền tảng quản trị và vận hành doanh nghiệp ICYCUBE: Chấm công trực tuyến, quản lý nhân sự và đánh giá hiệu suất.
            </p>
          </div>

          {/* Bottom Badge */}
          <div className="relative z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-gray-300 text-[11px] font-medium border border-white/10">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F5BA41] animate-pulse" />
              <span>Hệ thống nội bộ</span>
            </div>
          </div>
        </div>

        {/* Right Side: Form Panel */}
        <div className="md:col-span-7 p-8 sm:p-12 flex flex-col justify-center bg-white dark:bg-[#1A1A1E]">
          <div className="w-full max-w-md mx-auto space-y-6">
            
            {/* Header Title */}
            <div className="text-center space-y-1.5">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
                Đăng Nhập Hệ Thống
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                Nhập thông tin tài khoản để tiếp tục vào không gian làm việc
              </p>
              <div className="flex items-center justify-center gap-1 pt-1">
                <span className="w-2 h-2 rounded-full bg-[#694E96]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#F5BA41]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#A78EC6]" />
              </div>
            </div>

            {/* Login Form */}
            <form onSubmit={handleLogin} className="space-y-4 pt-2">
              {/* Email Input */}
              <div className="space-y-1">
                <label
                  htmlFor="email"
                  className="block text-xs font-medium text-gray-700 dark:text-gray-300"
                >
                  Email hoặc số điện thoại
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-4 flex items-center justify-center text-gray-400 pointer-events-none">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    id="email"
                    type="text"
                    placeholder="Email hoặc số điện thoại (vd: 0984123567)"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    className={`w-full h-12 pl-11 pr-4 rounded-full border ${
                      errors.email
                        ? "border-red-500 focus:ring-red-500"
                        : "border-gray-200 dark:border-[#2E2E34] focus:ring-[#694E96]"
                    } bg-gray-50/50 dark:bg-[#141418] text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:border-transparent transition`}
                    autoComplete="username"
                    disabled={isPending}
                  />
                </div>
                {errors.email && (
                  <p className="text-xs text-red-500 pl-4 pt-0.5">{errors.email}</p>
                )}
              </div>

              {/* Password Input */}
              <div className="space-y-1">
                <label
                  htmlFor="password"
                  className="block text-xs font-medium text-gray-700 dark:text-gray-300"
                >
                  Mật khẩu
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-4 flex items-center justify-center text-gray-400 pointer-events-none">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Nhập mật khẩu của bạn"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
                    }}
                    className={`w-full h-12 pl-11 pr-11 rounded-full border ${
                      errors.password
                        ? "border-red-500 focus:ring-red-500"
                        : "border-gray-200 dark:border-[#2E2E34] focus:ring-[#694E96]"
                    } bg-gray-50/50 dark:bg-[#141418] text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:border-transparent transition`}
                    autoComplete="current-password"
                    disabled={isPending}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition"
                    tabIndex={-1}
                    aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs text-red-500 pl-4 pt-0.5">{errors.password}</p>
                )}
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isPending}
                className="w-full h-12 rounded-full bg-[#694E96] hover:bg-[#543C7A] text-white font-semibold text-sm transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2 mt-2"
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

            {/* Development Quick Accounts Panel (Only in Dev Mode) */}
            {isDev && (
              <div className="pt-4 border-t border-gray-100 dark:border-[#26262C]">
                <div className="flex items-center justify-center gap-1.5 mb-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  <p className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                    Tài khoản thử nghiệm (Chế độ phát triển)
                  </p>
                </div>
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
                        className="p-2 rounded-xl border border-gray-200 dark:border-[#2E2E34] hover:border-[#694E96] dark:hover:border-[#A78EC6] bg-gray-50/70 dark:bg-[#141418] transition flex flex-col items-center justify-center text-center group"
                      >
                        <div className="flex items-center gap-1 text-xs font-semibold text-gray-800 dark:text-gray-200">
                          {getIcon()}
                          <span>{acc.roleName}</span>
                        </div>
                        <span className="text-[10px] text-gray-400 mt-0.5">{acc.subtitle}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

          </div>
        </div>

      </div>

      {/* Bottom Copyright */}
      <footer className="mt-6 text-center text-xs text-gray-400 dark:text-gray-600">
        ICYCUBE Workplace Management &copy; 2026. All rights reserved.
      </footer>
    </div>
  );
}
