import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { CohortEditor } from "@/features/cohorts/cohort-editor";
import { getCurrentUser } from "@/lib/auth/guard";
import { prisma } from "@/lib/prisma";

export const instant = false;

export const metadata: Metadata = {
  title: "Edit cohort",
};

function toDateInputValue(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export default async function EditCohortPage({
  params,
}: Readonly<{ params: Promise<{ id: string }> }>) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth?mode=login");
  }

  const { id } = await params;
  const now = new Date();
  const cohort = await prisma.cohort.findFirst({
    where: { id, tutorId: user.id },
    include: {
      tutor: { select: { slug: true } },
      classes: {
        where: { cancelledAt: null },
        select: { startsAt: true },
      },
    },
  });
  if (!cohort) {
    notFound();
  }

  const classesHeld = cohort.classes.filter((c) => c.startsAt <= now).length;

  return (
    <CohortEditor
      mode="edit"
      initial={{
        id: cohort.id,
        status: cohort.status,
        publicUrl:
          cohort.status !== "DRAFT" && cohort.tutor.slug
            ? `/${cohort.tutor.slug}/${cohort.slug}`
            : null,
        paidSeatsCount: cohort.paidSeatsCount,
        classesHeld,
        title: cohort.title,
        description: cohort.description,
        curriculumOutline: cohort.curriculumOutline,
        priceNaira: String(cohort.price),
        capacity: String(cohort.capacity),
        startsAt: toDateInputValue(cohort.startsAt),
        endsAt: toDateInputValue(cohort.endsAt),
        defaultClassLink: cohort.defaultClassLink ?? "",
        communityLink: cohort.communityLink ?? "",
        coverImageKey: cohort.coverImageKey ?? "",
        classesCount: cohort.classes.length,
      }}
    />
  );
}
