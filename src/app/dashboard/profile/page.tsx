import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { TutorProfile } from "@/features/privacy/tutor-profile";
import { getTutorProfileData } from "@/features/privacy/tutor-profile-query";
import { canAccessDashboard, getCurrentUser } from "@/lib/auth/guard";

export const metadata: Metadata = {
  title: "Profile and settings",
};

export default async function TutorProfilePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth?mode=login");
  }
  if (!canAccessDashboard(user, ["TUTOR"])) {
    notFound();
  }

  const data = await getTutorProfileData(user.id);
  if (!data) {
    notFound();
  }

  return (
    <Suspense fallback={null}>
      <TutorProfile data={data} />
    </Suspense>
  );
}
