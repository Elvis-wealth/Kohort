import type { Role } from "@prisma/client";
import { readSessionUserId } from "@/lib/auth/cookies";
import { prisma } from "@/lib/prisma";

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: Role;
}

export function canAccessDashboard(
  user: AuthenticatedUser | null,
  allowedRoles: readonly Role[] = ["ADMIN", "TUTOR", "TA", "LEARNER"]
): boolean {
  if (!user) return false;
  return allowedRoles.includes(user.role);
}

export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
  const secret = process.env.AUTH_SECRET;
  if (secret) {
    try {
      const userId = await readSessionUserId(secret);
      if (userId) {
        return prisma.user.findUnique({
          where: { id: userId },
          select: { id: true, email: true, role: true },
        });
      }
    } catch {
      return null;
    }
  }

  const previewEmail =
    process.env.NODE_ENV !== "production"
      ? process.env.DESIGN_PREVIEW_EMAIL?.trim()
      : undefined;
  if (previewEmail) {
    return prisma.user.findUnique({
      where: { email: previewEmail },
      select: { id: true, email: true, role: true },
    });
  }

  return null;
}
