import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { TutorSidebar } from "@/components/layout/TutorSidebar";
import { LogoutButton } from "@/components/logout-button";
import { SAMPLE_OVERVIEW_DATA } from "@/features/cohorts/tutor-overview-data";
import { canAccessDashboard, getCurrentUser } from "@/lib/auth/guard";

export const instant = false;

function UnauthorizedView() {
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 px-4 py-12">
      <h1 className="text-2xl font-bold text-ink">Access denied</h1>
      <p className="text-muted">
        This tutor dashboard is only available to tutor accounts.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/" className="text-ink underline underline-offset-2">
          Back to home
        </Link>
        <LogoutButton variant="secondary" />
      </div>
    </main>
  );
}

export default async function DashboardLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth?mode=login");
  }

  if (!canAccessDashboard(user, ["TUTOR"])) {
    return <UnauthorizedView />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <DashboardHeader
        userEmail={user.email}
        unreadNotifications={SAMPLE_OVERVIEW_DATA.unreadNotifications}
      />
      <div className="flex min-w-0 flex-1">
        <TutorSidebar
          active="dashboard"
          userEmail={user.email}
          counts={{
            cohorts: 4,
            nextClassChip: "Tue 7 PM",
            submissions: 23,
            learners: 126,
          }}
        />
        <main className="min-w-0 flex-1">
          <div className="w-full max-w-[1360px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
