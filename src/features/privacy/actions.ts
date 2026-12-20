"use server";

import { revalidatePath } from "next/cache";
import { canAccessDashboard, getCurrentUser } from "@/lib/auth/guard";
import { prisma } from "@/lib/prisma";

export interface TutorProfileActionResult {
  ok: boolean;
  message: string;
}

export async function saveTutorProfileAction(
  formData: FormData
): Promise<TutorProfileActionResult> {
  const user = await getCurrentUser();
  if (!user || !canAccessDashboard(user, ["TUTOR"])) {
    return { ok: false, message: "You must be signed in as a tutor." };
  }

  const name = String(formData.get("name") ?? "").trim();
  const bio = String(formData.get("bio") ?? "").trim();

  if (!name) {
    return { ok: false, message: "Name shown to learners is required." };
  }
  if (name.length > 100) {
    return { ok: false, message: "Name must be 100 characters or fewer." };
  }
  if (bio.length > 500) {
    return { ok: false, message: "Bio must be 500 characters or fewer." };
  }

  try {
    await prisma.user.update({
      where: { id: user.id },
      data: { name },
    });
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/profile");
    return { ok: true, message: "Profile saved." };
  } catch {
    return {
      ok: false,
      message: "Could not save profile right now. Please try again.",
    };
  }
}
