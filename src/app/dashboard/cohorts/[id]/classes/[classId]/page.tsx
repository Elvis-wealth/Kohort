import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ClassEditor } from "@/features/classes/class-editor";
import {
  formatUtcToWatDateInput,
  formatUtcToWatTimeInput,
} from "@/features/classes/links";
import { getCurrentUser } from "@/lib/auth/guard";
import { prisma } from "@/lib/prisma";

export const instant = false;

export const metadata: Metadata = {
  title: "Edit class",
};

export default async function EditClassPage({
  params,
}: Readonly<{ params: Promise<{ id: string; classId: string }> }>) {
  const user = await getCurrentUser();
  if (!user) redirect("/auth?mode=login");

  const { id, classId } = await params;
  const session = await prisma.classSession.findFirst({
    where: {
      id: classId,
      cohortId: id,
      cancelledAt: null,
      cohort: { tutorId: user.id },
    },
    include: {
      cohort: { select: { id: true, title: true, defaultClassLink: true } },
    },
  });
  if (!session) notFound();

  return (
    <ClassEditor
      mode="edit"
      cohortId={session.cohort.id}
      cohortTitle={session.cohort.title}
      cohortDefaultLink={session.cohort.defaultClassLink}
      classId={session.id}
      initial={{
        title: session.title,
        dateWat: formatUtcToWatDateInput(session.startsAt),
        timeWat: formatUtcToWatTimeInput(session.startsAt),
        durationMinutes: String(session.durationMinutes),
        linkMode: session.meetingLink ? "custom" : "default",
        customLink: session.meetingLink ?? "",
      }}
    />
  );
}
