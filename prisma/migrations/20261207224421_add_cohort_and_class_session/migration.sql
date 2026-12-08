-- CreateEnum
CREATE TYPE "CohortStatus" AS ENUM ('DRAFT', 'OPEN', 'CLOSED', 'PAUSED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "VideoTool" AS ENUM ('GOOGLE_MEET', 'ZOOM', 'TEAMS');

-- CreateTable
CREATE TABLE "Cohort" (
    "id" TEXT NOT NULL,
    "tutorId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "curriculumOutline" TEXT NOT NULL,
    "priceKobo" INTEGER NOT NULL,
    "capacity" INTEGER NOT NULL,
    "paidSeatsCount" INTEGER NOT NULL DEFAULT 0,
    "startsAt" TIMESTAMP(3) NOT NULL,
    "endsAt" TIMESTAMP(3) NOT NULL,
    "status" "CohortStatus" NOT NULL DEFAULT 'DRAFT',
    "coverImageKey" TEXT,
    "communityLink" TEXT,
    "defaultClassLink" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Cohort_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClassSession" (
    "id" TEXT NOT NULL,
    "cohortId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "startsAt" TIMESTAMP(3) NOT NULL,
    "durationMinutes" INTEGER NOT NULL,
    "videoTool" "VideoTool" NOT NULL,
    "meetingLink" TEXT,
    "driveFileId" TEXT,
    "recordingUrl" TEXT,
    "cancelledAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ClassSession_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Cohort_tutorId_status_idx" ON "Cohort"("tutorId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "Cohort_tutorId_slug_key" ON "Cohort"("tutorId", "slug");

-- CreateIndex
CREATE INDEX "ClassSession_cohortId_startsAt_idx" ON "ClassSession"("cohortId", "startsAt");

-- AddForeignKey
ALTER TABLE "Cohort" ADD CONSTRAINT "Cohort_tutorId_fkey" FOREIGN KEY ("tutorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClassSession" ADD CONSTRAINT "ClassSession_cohortId_fkey" FOREIGN KEY ("cohortId") REFERENCES "Cohort"("id") ON DELETE CASCADE ON UPDATE CASCADE;
