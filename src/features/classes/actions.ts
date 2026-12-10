"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canAccessDashboard, getCurrentUser } from "@/lib/auth/guard";
import { prisma } from "@/lib/prisma";
import {
  validateClassFormValues,
  type ClassFieldErrors,
  type ClassFormRawInput,
} from "./links";

export interface ClassActionState {
  status: "idle" | "error" | "saved";
  message?: string;
  fieldErrors?: ClassFieldErrors;
}

function readClassRaw(formData: FormData): ClassFormRawInput {
  return {
    title: String(formData.get("title") ?? ""),
    dateWat: String(formData.get("dateWat") ?? ""),
    timeWat: String(formData.get("timeWat") ?? ""),
    durationMinutes: String(formData.get("durationMinutes") ?? "120"),
    linkMode:
      String(formData.get("linkMode") ?? "default") === "custom"
        ? "custom"
        : "default",
    customLink: String(formData.get("customLink") ?? ""),
  };
}

export async function saveClassSessionAction(
  cohortId: string,
  classId: string | null,
  formData: FormData
): Promise<ClassActionState> {
  const user = await getCurrentUser();
  if (!user || !canAccessDashboard(user, ["TUTOR"])) {
    return { status: "error", message: "You must be signed in as a tutor." };
  }

  const cohort = await prisma.cohort.findFirst({
    where: { id: cohortId, tutorId: user.id },
    select: { id: true, defaultClassLink: true },
  });
  if (!cohort) return { status: "error", message: "Cohort not found." };

  const validated = validateClassFormValues(
    readClassRaw(formData),
    cohort.defaultClassLink
  );
  if (!validated.ok) {
    return {
      status: "error",
      message: "Please fix the highlighted fields before saving.",
      fieldErrors: validated.fieldErrors,
    };
  }

  let savedId = classId;
  try {
    if (classId) {
      const existing = await prisma.classSession.findFirst({
        where: { id: classId, cohortId: cohort.id, cancelledAt: null },
        select: { id: true },
      });
      if (!existing) return { status: "error", message: "Class not found." };
      await prisma.classSession.update({
        where: { id: existing.id },
        data: validated.data,
      });
    } else {
      const created = await prisma.classSession.create({
        data: { cohortId: cohort.id, ...validated.data },
        select: { id: true },
      });
      savedId = created.id;
    }
  } catch {
    return {
      status: "error",
      message: "Could not save class right now. Please try again.",
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/cohorts");
  revalidatePath(`/dashboard/cohorts/${cohort.id}`);
  revalidatePath(`/dashboard/cohorts/${cohort.id}/edit`);
  if (!classId && savedId) {
    redirect(`/dashboard/cohorts/${cohort.id}/classes/${savedId}`);
  }
  return { status: "saved", message: "Class saved." };
}

export async function deleteClassSessionAction(
  cohortId: string,
  classId: string
): Promise<{ ok: boolean; message?: string }> {
  const user = await getCurrentUser();
  if (!user || !canAccessDashboard(user, ["TUTOR"])) {
    return { ok: false, message: "You must be signed in as a tutor." };
  }

  try {
    const existing = await prisma.classSession.findFirst({
      where: {
        id: classId,
        cohortId,
        cohort: { tutorId: user.id },
        cancelledAt: null,
      },
      select: { id: true },
    });
    if (!existing) return { ok: false, message: "Class not found." };
    await prisma.classSession.update({
      where: { id: existing.id },
      data: { cancelledAt: new Date() },
    });
  } catch {
    return {
      ok: false,
      message: "Could not delete class right now. Please try again.",
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/cohorts");
  revalidatePath(`/dashboard/cohorts/${cohortId}`);
  revalidatePath(`/dashboard/cohorts/${cohortId}/edit`);
  redirect(`/dashboard/cohorts/${cohortId}/edit`);
}
