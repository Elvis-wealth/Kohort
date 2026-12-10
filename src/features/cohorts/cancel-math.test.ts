import { describe, expect, it } from "vitest";
import { calculateCancellationRefund } from "./cancel-math";

describe("F44 calculateCancellationRefund", () => {
  it("returns a full refund per learner before the first class is held", () => {
    const result = calculateCancellationRefund({
      price: 150_000, // ₦150,000
      paidSeats: 20,
      classesHeld: 0,
      classesScheduled: 12,
    });
    expect(result.refundPerLearner).toBe(150_000);
    expect(result.totalRefund).toBe(3_000_000);
    expect(result.kohortsFeeShare).toBe(195_000);
    expect(result.tutorShare).toBe(2_805_000);
  });

  it("matches the CancelCohort board pro-rata breakdown (10 of 12 classes held)", () => {
    const result = calculateCancellationRefund({
      price: 150_000, // ₦150,000
      paidSeats: 85,
      classesHeld: 10,
      classesScheduled: 12,
    });
    expect(result.classesNotHeld).toBe(2);
    expect(result.refundPerLearner).toBe(25_000); // ₦25,000
    expect(result.totalRefund).toBe(2_125_000); // ₦2,125,000
    expect(result.kohortsFeeShare).toBe(138_125); // ₦138,125
    expect(result.tutorShare).toBe(1_986_875); // ₦1,986,875
  });

  it("returns zero totals when no learners have paid", () => {
    const result = calculateCancellationRefund({
      price: 100_000,
      paidSeats: 0,
      classesHeld: 3,
      classesScheduled: 6,
    });
    expect(result.totalRefund).toBe(0);
    expect(result.kohortsFeeShare).toBe(0);
    expect(result.tutorShare).toBe(0);
  });
});
