import path from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type VideoTool } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const DESIGN_TUTOR_EMAIL = "tobi@kohorts.app";

const COHORT_4_CLASSES: ReadonlyArray<{
  title: string;
  startsAt: string;
  videoTool: VideoTool;
  driveFileId?: string;
  recordingUrl?: string;
}> = [
  {
    title: "Week 1: Kickoff and research",
    startsAt: "2026-11-03T18:00:00.000Z",
    videoTool: "GOOGLE_MEET",
    driveFileId: "drive-w1-1",
  },
  {
    title: "Week 1: Interviews",
    startsAt: "2026-11-05T18:00:00.000Z",
    videoTool: "GOOGLE_MEET",
    driveFileId: "drive-w1-2",
  },
  {
    title: "Week 2: Personas",
    startsAt: "2026-11-10T18:00:00.000Z",
    videoTool: "GOOGLE_MEET",
    driveFileId: "drive-w2-1",
  },
  {
    title: "Week 2: Persona review",
    startsAt: "2026-11-12T18:00:00.000Z",
    videoTool: "GOOGLE_MEET",
  },
  {
    title: "Week 3: Journey maps",
    startsAt: "2026-11-17T18:00:00.000Z",
    videoTool: "GOOGLE_MEET",
    driveFileId: "drive-w3-1",
  },
  {
    title: "Week 3: Guest talk",
    startsAt: "2026-11-19T18:00:00.000Z",
    videoTool: "ZOOM",
    recordingUrl: "https://zoom.us/rec/share/sample-guest-talk",
  },
  {
    title: "Week 4: Wireframes",
    startsAt: "2026-11-24T18:00:00.000Z",
    videoTool: "GOOGLE_MEET",
    driveFileId: "drive-w4-1",
  },
  {
    title: "Week 4: Wireframe review",
    startsAt: "2026-11-26T18:00:00.000Z",
    videoTool: "GOOGLE_MEET",
    driveFileId: "drive-w4-2",
  },
  {
    title: "Week 5: User flows",
    startsAt: "2026-12-01T18:00:00.000Z",
    videoTool: "GOOGLE_MEET",
    driveFileId: "drive-w5-1",
  },
  {
    title: "Week 5: Flow review",
    startsAt: "2026-12-03T18:00:00.000Z",
    videoTool: "GOOGLE_MEET",
  },
  {
    title: "Week 6: Usability testing",
    startsAt: "2026-12-10T18:00:00.000Z",
    videoTool: "GOOGLE_MEET",
  },
  {
    title: "Week 6: Testing review",
    startsAt: "2026-12-12T18:00:00.000Z",
    videoTool: "GOOGLE_MEET",
  },
];

async function seedDesign() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL must be set in .env.local");
  }

  const adapter = new PrismaPg({ connectionString });
  const prisma = new PrismaClient({ adapter });

  try {
    const tutor = await prisma.user.upsert({
      where: { email: DESIGN_TUTOR_EMAIL },
      update: { name: "Tobi Adeyemi", slug: "tobi-adeyemi", role: "TUTOR" },
      create: {
        email: DESIGN_TUTOR_EMAIL,
        slug: "tobi-adeyemi",
        name: "Tobi Adeyemi",
        role: "TUTOR",
      },
    });

    await prisma.cohort.deleteMany({ where: { tutorId: tutor.id } });

    const c4 = await prisma.cohort.create({
      data: {
        tutorId: tutor.id,
        slug: "ui-ux-bootcamp-cohort-4",
        title: "UI/UX Bootcamp, Cohort 4",
        description:
          "Six-week live cohort covering UI/UX foundations and prototyping.",
        curriculumOutline:
          "Week 1 to 6: Research, Wireframes, UI Systems, Prototyping, Usability Testing",
        price: 150_000,
        capacity: 100,
        paidSeatsCount: 85,
        startsAt: new Date("2026-11-03T12:00:00.000Z"),
        endsAt: new Date("2026-12-13T12:00:00.000Z"),
        status: "CLOSED",
        defaultClassLink: "https://meet.google.com/abc-defg-hij",
        communityLink: "https://chat.whatsapp.com/samplecohort4",
      },
    });

    await prisma.classSession.createMany({
      data: COHORT_4_CLASSES.map((cls) => ({
        cohortId: c4.id,
        title: cls.title,
        startsAt: new Date(cls.startsAt),
        durationMinutes: 120,
        videoTool: cls.videoTool,
        driveFileId: cls.driveFileId ?? null,
        recordingUrl: cls.recordingUrl ?? null,
      })),
    });

    const pd2 = await prisma.cohort.create({
      data: {
        tutorId: tutor.id,
        slug: "product-design-cohort-2",
        title: "Product Design, Cohort 2",
        description:
          "Ten-week product design cohort with live studio critiques.",
        curriculumOutline:
          "Week 1 to 10: Discovery, Systems, Interaction Design, Capstone",
        price: 200_000,
        capacity: 40,
        paidSeatsCount: 41,
        startsAt: new Date("2026-11-24T12:00:00.000Z"),
        endsAt: new Date("2027-02-02T12:00:00.000Z"),
        status: "OPEN",
      },
    });

    await prisma.classSession.create({
      data: {
        cohortId: pd2.id,
        title: "Week 2: Design systems workshop",
        startsAt: new Date("2026-12-12T09:00:00.000Z"),
        durationMinutes: 120,
        videoTool: "ZOOM",
      },
    });

    await prisma.cohort.create({
      data: {
        tutorId: tutor.id,
        slug: "ui-ux-bootcamp-cohort-5",
        title: "UI/UX Bootcamp, Cohort 5",
        description: "Upcoming six-week UI/UX bootcamp cohort.",
        curriculumOutline: "Draft curriculum outline",
        price: 150_000,
        capacity: 100,
        paidSeatsCount: 0,
        startsAt: new Date("2027-01-12T12:00:00.000Z"),
        endsAt: new Date("2027-02-23T12:00:00.000Z"),
        status: "DRAFT",
      },
    });

    await prisma.cohort.create({
      data: {
        tutorId: tutor.id,
        slug: "ui-ux-bootcamp-cohort-3",
        title: "UI/UX Bootcamp, Cohort 3",
        description: "Completed six-week UI/UX bootcamp cohort.",
        curriculumOutline: "Week 1 to 6: Research through capstone delivery",
        price: 150_000,
        capacity: 100,
        paidSeatsCount: 92,
        startsAt: new Date("2026-09-01T12:00:00.000Z"),
        endsAt: new Date("2026-10-11T12:00:00.000Z"),
        status: "CLOSED",
      },
    });

    console.info(
      `Seeded 4 design cohorts (cohort4=${c4.id}) for ${DESIGN_TUTOR_EMAIL}`
    );
  } finally {
    await prisma.$disconnect();
  }
}

seedDesign().catch((err) => {
  console.error(err);
  process.exit(1);
});
