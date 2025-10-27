// Helper function để kiểm tra availability cho Food & Beverage
const dayNames = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const monthNames = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];

export function isMatchedAvailability(
  rule: any,
  charterDate: Date,
  guestAmount: number = 0,
  min: number = 0,
  max: number = 0
): boolean {
  if (!rule.days || !rule.months) return true;

  // Parse days và months từ rule (format: "monday,tuesday,thursday,friday,saturday")
  const days = rule.days
    .toLowerCase()
    .split(",")
    .map((d: string) => d.trim());
  const months = rule.months
    .toLowerCase()
    .split(",")
    .map((m: string) => m.trim());
  // Lấy day và month của charterDate
  const charterDayName = dayNames[charterDate.getDay()];
  const charterMonthName = monthNames[charterDate.getMonth()];
  const isDayMatch = days.includes(charterDayName);
  const isMonthMatch = months.includes(charterMonthName);
  // const isCharterDurationMatch = charterDuration >= rule.minCharter && charterDuration <= rule.maxCharter;
  // const isGuestAmountMatch = guestAmount >= rule.minGuest && guestAmount <= rule.maxGuest;
  const isValidMin = min === 0 || guestAmount >= min;
  const isValidMax = max === 0 || guestAmount <= max;

  return isDayMatch && isMonthMatch && isValidMin && isValidMax;
}
