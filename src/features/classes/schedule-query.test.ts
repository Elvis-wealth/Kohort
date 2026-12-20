import { describe, expect, it } from "vitest";
import { filterScheduleClasses } from "./cohort-schedule";
import {
  buildCohortScheduleViewModel,
  groupScheduleByWeek,
  type RawScheduleInput,
} from "./schedule-query";

const FIXED_NOW = new Date("2026-12-07T12:00:00.000Z");

const SAMPLE_INPUT: RawScheduleInput = {
  tutorEmail: "tobi@kohorts.app",
  cohort: {
    id: "coh-4",
    title: "UI/UX Bootcamp, Cohort 4",
    status: "CLOSED",
    startsAt: new Date("2026-11-03T12:00:00.000Z"),
    endsAt: new Date("2026-12-13T12:00:00.000Z"),
    paidSeatsCount: 85,
    defaultClassLink: "https://meet.google.com/abc-defg-hij",
    communityLink: "https://chat.whatsapp.com/sample",
  },
  classes: [
    {
      id: "cls-1",
      title: "Week 1: Kickoff and research",
      startsAt: new Date("2026-11-03T18:00:00.000Z"),
      durationMinutes: 120,
      videoTool: "GOOGLE_MEET",
      driveFileId: "drive-1",
      recordingUrl: null,
    },
    {
      id: "cls-2",
      title: "Week 1: Guest talk",
      startsAt: new Date("2026-11-05T18:00:00.000Z"),
      durationMinutes: 120,
      videoTool: "ZOOM",
      driveFileId: null,
      recordingUrl: "https://zoom.us/rec/share/guest",
    },
    {
      id: "cls-3",
      title: "Week 2: Flow review",
      startsAt: new Date("2026-11-12T18:00:00.000Z"),
      durationMinutes: 120,
      videoTool: "GOOGLE_MEET",
      driveFileId: null,
      recordingUrl: null,
    },
    {
      id: "cls-4",
      title: "Week 6: Usability testing",
      startsAt: new Date("2026-12-08T18:00:00.000Z"),
      durationMinutes: 120,
      videoTool: "GOOGLE_MEET",
      driveFileId: null,
      recordingUrl: null,
    },
  ],
};

describe("F15 CohortSchedule view model and filters", () => {
  it("computes recording statuses, stats, and attention items accurately", () => {
    const vm = buildCohortScheduleViewModel(SAMPLE_INPUT, FIXED_NOW);

    expect(vm.status).toBe("Enrolment closed");
    expect(vm.learnersCount).toBe(85);
    expect(vm.metaLine).toContain("3 Nov to 13 Dec");
    expect(vm.metaLine).toContain("Google Meet");
    expect(vm.metaLine).toContain("WhatsApp community");

    expect(vm.classes.map((c) => c.status)).toEqual([
      "Attached",
      "Link pasted",
      "Missing",
      "Upcoming",
    ]);
    expect(vm.classes.map((c) => c.action)).toEqual([
      "View",
      "View",
      "Attach",
      "Edit",
    ]);

    expect(vm.stats[0]).toMatchObject({
      label: "Classes held",
      value: "3 of 4",
    });
    expect(vm.stats[2]).toMatchObject({
      label: "Recordings attached",
      value: "2",
    });
    expect(vm.stats[3]).toMatchObject({
      label: "Need a recording",
      value: "1",
    });

    expect(vm.attention).toHaveLength(1);
    expect(vm.attention[0]).toMatchObject({
      classId: "cls-3",
      title: "Flow review",
      action: "Attach recording",
    });
  });

  it("filters classes by tab and groups into weeks with date ranges", () => {
    const vm = buildCohortScheduleViewModel(SAMPLE_INPUT, FIXED_NOW);

    expect(filterScheduleClasses(vm.classes, "all")).toHaveLength(4);
    expect(filterScheduleClasses(vm.classes, "held")).toHaveLength(3);
    expect(filterScheduleClasses(vm.classes, "up")).toHaveLength(1);
    expect(filterScheduleClasses(vm.classes, "need")).toHaveLength(1);

    const weeks = groupScheduleByWeek(vm.classes, vm.classes);
    expect(weeks).toHaveLength(3);
    expect(weeks[0]).toMatchObject({
      label: "Week 1",
      range: "Tue 3 Nov to Thu 5 Nov",
    });
    expect(weeks[0].items).toHaveLength(2);
  });

  it("shows 'Not Started | Not Published' for a draft cohort", () => {
    const vm = buildCohortScheduleViewModel(
      {
        ...SAMPLE_INPUT,
        cohort: { ...SAMPLE_INPUT.cohort, status: "DRAFT" },
        classes: [],
      },
      FIXED_NOW
    );
    expect(vm.status).toBe("Draft");
    expect(vm.metaLine).toBe("Not Started | Not Published");
    expect(vm.showCancelButton).toBe(false);
  });
});
