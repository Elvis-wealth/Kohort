import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CohortsList } from "@/features/cohorts/cohorts-list";
import { getTutorCohortsList } from "@/features/cohorts/tutor-overview-query";
import { getCurrentUser } from "@/lib/auth/guard";

export const metadata: Metadata = {
  title: "Cohorts",
};

export default async function DashboardCohortsPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth?mode=login");
  }

  const rows = await getTutorCohortsList(user.id);
  return <CohortsList rows={rows} />;
}
