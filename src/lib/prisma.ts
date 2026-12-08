import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

function createPrismaClient(): PrismaClient {
  const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL ?? "",
  });
  return new PrismaClient({ adapter });
}

function getOrCreatePrismaClient(): PrismaClient {
  const existing = globalForPrisma.prisma;
  if (existing && "cohort" in existing && "classSession" in existing) {
    return existing;
  }
  return createPrismaClient();
}

export const prisma = getOrCreatePrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
