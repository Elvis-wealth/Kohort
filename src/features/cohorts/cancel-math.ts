/**
 * PRD 3.2 F9 & F44: Kohorts takes a 6.5% platform fee and returns its fee share
 * in the same proportion on cohort cancellation.
 */
export const KOHORTS_PLATFORM_FEE_RATE = 0.065;

export interface CancellationRefundInput {
  priceKobo: number;
  paidSeats: number;
  classesHeld: number;
  classesScheduled: number;
}

export interface CancellationRefundBreakdown {
  classesHeld: number;
  classesScheduled: number;
  classesNotHeld: number;
  paidSeats: number;
  refundPerLearnerKobo: number;
  totalRefundKobo: number;
  kohortsFeeShareKobo: number;
  tutorShareKobo: number;
}

export function calculateCancellationRefund(
  input: CancellationRefundInput
): CancellationRefundBreakdown {
  const priceKobo = Math.max(0, Math.round(input.priceKobo));
  const paidSeats = Math.max(0, Math.round(input.paidSeats));
  const classesScheduled = Math.max(0, Math.round(input.classesScheduled));
  const classesHeld = Math.min(
    classesScheduled,
    Math.max(0, Math.round(input.classesHeld))
  );
  const classesNotHeld = Math.max(0, classesScheduled - classesHeld);

  let refundPerLearnerKobo = priceKobo;
  if (classesHeld > 0 && classesScheduled > 0) {
    refundPerLearnerKobo = Math.round(
      (priceKobo * classesNotHeld) / classesScheduled
    );
  }

  const totalRefundKobo = refundPerLearnerKobo * paidSeats;
  const kohortsFeeShareKobo = Math.round(
    totalRefundKobo * KOHORTS_PLATFORM_FEE_RATE
  );
  const tutorShareKobo = totalRefundKobo - kohortsFeeShareKobo;

  return {
    classesHeld,
    classesScheduled,
    classesNotHeld,
    paidSeats,
    refundPerLearnerKobo,
    totalRefundKobo,
    kohortsFeeShareKobo,
    tutorShareKobo,
  };
}
