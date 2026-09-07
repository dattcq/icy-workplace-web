import { getCurrentUser } from "@/features/auth/actions/auth-actions";
import { Header } from "@/components/navigation/header";
import { DesktopSidebar } from "@/components/navigation/desktop-sidebar";
import { MobileBottomNav } from "@/components/navigation/mobile-bottom-nav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile } = await getCurrentUser();

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] dark:bg-[#141414] text-foreground">
      {/* Top Header */}
      <Header profile={profile} />

      {/* Main Content Area with Sidebar */}
      <div className="flex flex-1 w-full">
        <DesktopSidebar profile={profile} />
        <main className="flex-1 w-full p-4 sm:p-6 lg:p-8 pb-20 md:pb-8 max-w-6xl mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav profile={profile} />
    </div>
  );
}
