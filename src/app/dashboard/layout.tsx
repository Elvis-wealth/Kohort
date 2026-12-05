import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { canAccessDashboard, getCurrentUser } from "@/lib/auth/guard";

export const instant = false;

export default async function DashboardLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  const user = await getCurrentUser();
  if (!user || !canAccessDashboard(user)) {
    redirect("/auth?mode=login");
  }

  return (
    <DashboardShell user={{ email: user.email, role: user.role }}>
      {children}
    </DashboardShell>
  );
}
