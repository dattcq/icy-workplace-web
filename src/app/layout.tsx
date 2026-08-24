import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({ subsets: ["latin", "vietnamese"] });

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#694E96",
};

export const metadata: Metadata = {
  title: "ICYCUBE Workplace - Hệ Thống Quản Lý Nội Bộ",
  description: "Hệ thống quản lý nội bộ ICYCUBE: Chấm công linh hoạt, duyệt KPI video & Booking KOL",
  icons: {
    icon: "/logo-light.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className={`${inter.className} min-h-screen bg-background text-foreground antialiased selection:bg-icy-yellow selection:text-black`}>
        {children}
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}
