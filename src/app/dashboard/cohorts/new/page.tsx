import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CohortEditor } from "@/features/cohorts/cohort-editor";
import { getCurrentUser } from "@/lib/auth/guard";

export const metadata: Metadata = {
  title: "Create cohort",
};

export default async function NewCohortPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth?mode=login");
  }

  return (
    <CohortEditor
      mode="create"
      initial={{
        title: "",
        description: "",
        curriculumOutline: "",
        priceNaira: "",
        capacity: "40",
        startsAt: "",
        endsAt: "",
        defaultClassLink: "",
        communityLink: "",
        coverImageKey: "",
        classesCount: 0,
      }}
    />
  );
}
