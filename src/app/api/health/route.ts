import { NextResponse } from "next/server";
import { checkDatabaseHealth } from "@/lib/health";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const result = await checkDatabaseHealth(prisma);
  return NextResponse.json(result.body, { status: result.status });
}
