import {
  differenceInHours,
  isSameDay,
  setHours,
  setMilliseconds,
  setMinutes,
  setSeconds,
} from "date-fns";

const TIME_RANGES = {
  morning: { start: 8, end: 12 }, // Morning: 8am-12pm
  day: { start: 12, end: 17 }, // Daytime: 12pm-5pm
  night: { start: 17, end: 23 }, // Evening: 5pm-11pm  // 5:00 PM
};

type TakenTime = {
  start: Date;
  end: Date;
};

type Availability = {
  morning: boolean;
  day: boolean;
  night: boolean;
};
export function checkBookingAvailability(
  targetDate: Date,
  takenTimes: TakenTime[],
  minBookingDuration: number
): Availability {
  const isTimeRangeAvailable = (startHour: number, endHour: number): boolean => {
    const rangeStart = setMilliseconds(
      setSeconds(setMinutes(setHours(targetDate, startHour), 0), 0),
      0
    );
    const rangeEnd = setMilliseconds(
      setSeconds(setMinutes(setHours(targetDate, endHour), 0), 0),
      0
    );

    const rangeDurationHours = differenceInHours(rangeEnd, rangeStart);
    if (rangeDurationHours < minBookingDuration) {
      return false;
    }

    const relevantTakenTimes = takenTimes
      .filter((takenTime) => {
        if (!isSameDay(takenTime.start, targetDate)) {
          return false;
        }
        return takenTime.start < rangeEnd && takenTime.end > rangeStart;
      })
      .map((takenTime) => ({
        start: takenTime.start < rangeStart ? rangeStart : takenTime.start,
        end: takenTime.end > rangeEnd ? rangeEnd : takenTime.end,
      }))
      .sort((a, b) => a.start.getTime() - b.start.getTime());

    if (relevantTakenTimes.length === 0) {
      return true;
    }

    let currentTime = rangeStart;

    for (const takenTime of relevantTakenTimes) {
      const gapHours = differenceInHours(takenTime.start, currentTime);
      if (gapHours >= minBookingDuration) {
        return true;
      }
      currentTime = takenTime.end;
    }

    const finalGapHours = differenceInHours(rangeEnd, currentTime);
    return finalGapHours >= minBookingDuration;
  };

  return {
    morning: isTimeRangeAvailable(TIME_RANGES.morning.start, TIME_RANGES.morning.end),
    day: isTimeRangeAvailable(TIME_RANGES.day.start, TIME_RANGES.day.end),
    night: isTimeRangeAvailable(TIME_RANGES.night.start, TIME_RANGES.night.end),
  };
}
