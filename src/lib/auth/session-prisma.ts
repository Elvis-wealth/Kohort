import { prisma } from "@/lib/prisma";
import type { SessionDelegate } from "@/lib/auth/session-store";

export const prismaSessionDelegate: SessionDelegate = {
  async create({ data }) {
    return prisma.session.create({
      data: {
        userId: data.userId,
        tokenHash: data.tokenHash,
        createdAt: data.createdAt,
        lastActiveAt: data.lastActiveAt,
        expiresAt: data.expiresAt,
        userAgent: data.userAgent ?? null,
      },
    });
  },
  async update({ where, data }) {
    return prisma.session.update({
      where: { id: where.id },
      data: {
        lastActiveAt: data.lastActiveAt,
        expiresAt: data.expiresAt,
        revokedAt: data.revokedAt,
      },
    });
  },
};
