/**
 * PRD 3.2 F9 & F44: Kohorts takes a 6.5% platform fee and returns its fee share
 * in the same proportion on cohort cancellation.
 */
export const KOHORTS_PLATFORM_FEE_RATE = 0.065;

export interface CancellationRefundInput {
  price: number;
  paidSeats: number;
  classesHeld: number;
  classesScheduled: number;
}

export interface CancellationRefundBreakdown {
  classesHeld: number;
  classesScheduled: number;
  classesNotHeld: number;
  paidSeats: number;
  refundPerLearner: number;
  totalRefund: number;
  kohortsFeeShare: number;
  tutorShare: number;
}

export function calculateCancellationRefund(
  input: CancellationRefundInput
): CancellationRefundBreakdown {
  const price = Math.max(0, Math.round(input.price));
  const paidSeats = Math.max(0, Math.round(input.paidSeats));
  const classesScheduled = Math.max(0, Math.round(input.classesScheduled));
  const classesHeld = Math.min(
    classesScheduled,
    Math.max(0, Math.round(input.classesHeld))
  );
  const classesNotHeld = Math.max(0, classesScheduled - classesHeld);

  let refundPerLearner = price;
  if (classesHeld > 0 && classesScheduled > 0) {
    refundPerLearner = Math.round((price * classesNotHeld) / classesScheduled);
  }

  const totalRefund = refundPerLearner * paidSeats;
  const kohortsFeeShare = Math.round(totalRefund * KOHORTS_PLATFORM_FEE_RATE);
  const tutorShare = totalRefund - kohortsFeeShare;

  return {
    classesHeld,
    classesScheduled,
    classesNotHeld,
    paidSeats,
    refundPerLearner,
    totalRefund,
    kohortsFeeShare,
    tutorShare,
  };
}
