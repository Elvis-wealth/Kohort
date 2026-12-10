import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ClassEditor } from "@/features/classes/class-editor";
import { getCurrentUser } from "@/lib/auth/guard";
import { prisma } from "@/lib/prisma";

export const instant = false;

export const metadata: Metadata = {
  title: "Add class",
};

export default async function NewClassPage({
  params,
}: Readonly<{ params: Promise<{ id: string }> }>) {
  const user = await getCurrentUser();
  if (!user) redirect("/auth?mode=login");

  const { id } = await params;
  const cohort = await prisma.cohort.findFirst({
    where: { id, tutorId: user.id },
    select: { id: true, title: true, defaultClassLink: true },
  });
  if (!cohort) notFound();

  return (
    <ClassEditor
      mode="create"
      cohortId={cohort.id}
      cohortTitle={cohort.title}
      cohortDefaultLink={cohort.defaultClassLink}
      classId={null}
      initial={{
        title: "",
        dateWat: "",
        timeWat: "19:00",
        durationMinutes: "120",
        linkMode: cohort.defaultClassLink ? "default" : "custom",
        customLink: "",
      }}
    />
  );
}
