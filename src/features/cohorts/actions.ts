"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canAccessDashboard, getCurrentUser } from "@/lib/auth/guard";
import { prisma } from "@/lib/prisma";
import {
  slugifyCohortTitle,
  validateCohortFormValues,
  type CohortFieldErrors,
  type CohortFormRawInput,
} from "./schemas";

export interface CohortDraftActionState {
  status: "idle" | "error" | "saved";
  message?: string;
  fieldErrors?: CohortFieldErrors;
}

function readRawFromFormData(formData: FormData): CohortFormRawInput {
  return {
    title: String(formData.get("title") ?? ""),
    description: String(formData.get("description") ?? ""),
    curriculumOutline: String(formData.get("curriculumOutline") ?? ""),
    priceNaira: String(formData.get("priceNaira") ?? ""),
    capacity: String(formData.get("capacity") ?? ""),
    startsAt: String(formData.get("startsAt") ?? ""),
    endsAt: String(formData.get("endsAt") ?? ""),
    defaultClassLink: String(formData.get("defaultClassLink") ?? ""),
    communityLink: String(formData.get("communityLink") ?? ""),
  };
}

async function createUniqueSlug(
  tutorId: string,
  title: string
): Promise<string> {
  const base = slugifyCohortTitle(title);
  const existing = await prisma.cohort.findFirst({
    where: { tutorId, slug: base },
    select: { id: true },
  });
  if (!existing) return base;
  return `${base}-${Math.random().toString(36).slice(2, 6)}`;
}

async function persistExistingDraft(
  cohortId: string,
  tutorId: string,
  data: Parameters<typeof prisma.cohort.update>[0]["data"]
): Promise<CohortDraftActionState> {
  const owned = await prisma.cohort.findFirst({
    where: { id: cohortId, tutorId },
    select: { id: true },
  });
  if (!owned) return { status: "error", message: "Cohort not found." };
  await prisma.cohort.update({ where: { id: owned.id }, data });
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/cohorts");
  revalidatePath(`/dashboard/cohorts/${owned.id}/edit`);
  return { status: "saved", message: "Draft saved." };
}

export async function saveCohortDraftAction(
  _prevState: CohortDraftActionState,
  formData: FormData
): Promise<CohortDraftActionState> {
  const user = await getCurrentUser();
  if (!user || !canAccessDashboard(user, ["TUTOR"])) {
    return { status: "error", message: "You must be signed in as a tutor." };
  }

  const validated = validateCohortFormValues(readRawFromFormData(formData));
  if (!validated.ok) {
    return {
      status: "error",
      message: "Please fix the highlighted fields before saving.",
      fieldErrors: validated.fieldErrors,
    };
  }

  const cohortId = String(formData.get("cohortId") ?? "").trim();
  let createdId: string | null = null;
  try {
    if (cohortId) {
      return await persistExistingDraft(cohortId, user.id, validated.data);
    }
    const slug = await createUniqueSlug(user.id, validated.data.title);
    const created = await prisma.cohort.create({
      data: { tutorId: user.id, slug, status: "DRAFT", ...validated.data },
      select: { id: true },
    });
    createdId = created.id;
  } catch {
    return {
      status: "error",
      message:
        "Could not save draft right now. Please restart the dev server if you just ran a migration, then try again.",
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/cohorts");
  redirect(`/dashboard/cohorts/${createdId}/edit`);
}

export interface CohortMutationResult {
  ok: boolean;
  message?: string;
}

export async function deleteCohortDraftAction(
  cohortId: string
): Promise<CohortMutationResult> {
  const user = await getCurrentUser();
  if (!user || !canAccessDashboard(user, ["TUTOR"])) {
    return { ok: false, message: "You must be signed in as a tutor." };
  }

  const id = cohortId.trim();
  if (!id) return { ok: false, message: "Cohort not found." };

  try {
    const draft = await prisma.cohort.findFirst({
      where: { id, tutorId: user.id },
      select: { id: true, status: true, paidSeatsCount: true },
    });
    if (!draft) return { ok: false, message: "Cohort not found." };
    if (draft.status !== "DRAFT" || draft.paidSeatsCount > 0) {
      return {
        ok: false,
        message: "Only unpublished drafts with zero paid seats can be deleted.",
      };
    }
    await prisma.cohort.delete({ where: { id: draft.id } });
  } catch {
    return {
      ok: false,
      message: "Could not delete draft right now. Please try again.",
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/cohorts");
  redirect("/dashboard/cohorts");
}

export async function cancelCohortAction(
  cohortId: string,
  confirmed: boolean
): Promise<CohortMutationResult> {
  const user = await getCurrentUser();
  if (!user || !canAccessDashboard(user, ["TUTOR"])) {
    return { ok: false, message: "You must be signed in as a tutor." };
  }
  if (!confirmed) {
    return {
      ok: false,
      message: "Please confirm that cancellation cannot be undone.",
    };
  }

  const id = cohortId.trim();
  if (!id) return { ok: false, message: "Cohort not found." };

  try {
    const cohort = await prisma.cohort.findFirst({
      where: { id, tutorId: user.id },
      select: { id: true, status: true },
    });
    if (!cohort) return { ok: false, message: "Cohort not found." };
    if (cohort.status === "DRAFT" || cohort.status === "CANCELLED") {
      return { ok: false, message: "This cohort cannot be cancelled." };
    }
    await prisma.cohort.update({
      where: { id: cohort.id },
      data: { status: "CANCELLED" },
    });
  } catch {
    return {
      ok: false,
      message: "Could not cancel cohort right now. Please try again.",
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/cohorts");
  revalidatePath(`/dashboard/cohorts/${id}/edit`);
  redirect("/dashboard/cohorts");
}
