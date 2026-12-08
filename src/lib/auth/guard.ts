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
  if (!secret) return null;

  try {
    const userId = await readSessionUserId(secret);
    if (!userId) return null;
    return prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, role: true },
    });
  } catch {
    return null;
  }
}
