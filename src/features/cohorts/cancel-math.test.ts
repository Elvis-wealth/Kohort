import { describe, expect, it } from "vitest";
import { calculateCancellationRefund } from "./cancel-math";

describe("F44 calculateCancellationRefund", () => {
  it("returns a full refund per learner before the first class is held", () => {
    const result = calculateCancellationRefund({
      priceKobo: 15_000_000, // ₦150,000
      paidSeats: 20,
      classesHeld: 0,
      classesScheduled: 12,
    });
    expect(result.refundPerLearnerKobo).toBe(15_000_000);
    expect(result.totalRefundKobo).toBe(300_000_000);
    expect(result.kohortsFeeShareKobo).toBe(19_500_000);
    expect(result.tutorShareKobo).toBe(280_500_000);
  });

  it("matches the CancelCohort board pro-rata breakdown (10 of 12 classes held)", () => {
    const result = calculateCancellationRefund({
      priceKobo: 15_000_000, // ₦150,000
      paidSeats: 85,
      classesHeld: 10,
      classesScheduled: 12,
    });
    expect(result.classesNotHeld).toBe(2);
    expect(result.refundPerLearnerKobo).toBe(2_500_000); // ₦25,000
    expect(result.totalRefundKobo).toBe(212_500_000); // ₦2,125,000
    expect(result.kohortsFeeShareKobo).toBe(13_812_500); // ₦138,125
    expect(result.tutorShareKobo).toBe(198_687_500); // ₦1,986,875
  });

  it("returns zero totals when no learners have paid", () => {
    const result = calculateCancellationRefund({
      priceKobo: 10_000_000,
      paidSeats: 0,
      classesHeld: 3,
      classesScheduled: 6,
    });
    expect(result.totalRefundKobo).toBe(0);
    expect(result.kohortsFeeShareKobo).toBe(0);
    expect(result.tutorShareKobo).toBe(0);
  });
});
