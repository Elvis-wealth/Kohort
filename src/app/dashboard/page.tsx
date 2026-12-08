import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { formatTutorName } from "@/components/layout/tutor-sidebar-data";
import { TutorOverview } from "@/features/cohorts/tutor-overview";
import { getTutorOverviewData } from "@/features/cohorts/tutor-overview-query";
import { getCurrentUser } from "@/lib/auth/guard";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth?mode=login");
  }

  const userName = formatTutorName(user.email);
  const data = await getTutorOverviewData(user.id);

  return <TutorOverview data={data} userName={userName} />;
}
