import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { CohortSchedule } from "@/features/classes/cohort-schedule";
import { getCohortScheduleData } from "@/features/classes/schedule-query";
import { canAccessDashboard, getCurrentUser } from "@/lib/auth/guard";

export const metadata: Metadata = {
  title: "Cohort schedule",
};

export default async function CohortSchedulePage({
  params,
}: Readonly<{ params: Promise<{ id: string }> }>) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth?mode=login");
  }
  if (!canAccessDashboard(user, ["TUTOR"])) {
    notFound();
  }

  const { id } = await params;
  const data = await getCohortScheduleData(user.id, user.email, id);
  if (!data) {
    notFound();
  }

  return (
    <Suspense fallback={null}>
      <CohortSchedule data={data} />
    </Suspense>
  );
}
