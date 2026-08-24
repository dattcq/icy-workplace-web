import { redirect } from "next/navigation";
import { getCurrentUser } from "@/features/auth/actions/auth-actions";
import { getDefaultDashboardForRole } from "@/features/auth/utils";

export default async function RootPage() {
  const { user, profile } = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const target = getDefaultDashboardForRole(profile?.role);
  redirect(target);
}
