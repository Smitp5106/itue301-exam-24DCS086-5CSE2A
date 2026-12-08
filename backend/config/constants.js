const ALLOWED_TIME_SLOTS = [
  '09:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '02:00 PM',
  '03:00 PM',
  '04:00 PM',
  '05:00 PM',
];

const VISIT_TYPES = ['in-person', 'video'];

const APPOINTMENT_STATUSES = [
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

const STATUS_PROGRESSION = [
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
];

/**
 * Compute payable consultation fee based on visit type.
 * Scenario rule: in-person = 100% of consultationFee, video = 80% of consultationFee.
 */
function calculateFee(consultationFee, visitType) {
  if (visitType === 'video') {
    return Math.round(consultationFee * 0.8);
  }
  return consultationFee;
}

module.exports = {
  ALLOWED_TIME_SLOTS,
  VISIT_TYPES,
  APPOINTMENT_STATUSES,
  STATUS_PROGRESSION,
  calculateFee,
};
