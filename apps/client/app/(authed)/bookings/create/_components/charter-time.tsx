"use client";

import { to24Hours } from "@client/app/utils/to24Hours";
import { Button } from "@workspace/ui/components/button";
import { Column as Box, Column, Row } from "@workspace/ui/components/flex";
import { Text } from "@workspace/ui/components/text";
import { cn } from "@workspace/ui/lib/utils";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { UseFormReturn } from "react-hook-form";

import { type ZForm } from "../../_schemas/z-form";

// Helper function to convert "3PM" format to "3:00 PM" format for to24Hours
const convertToDateFnsFormat = (time12h: string): string => {
  if (time12h === "Other" || time12h === "time") return time12h;

  // Match patterns like "3PM", "12AM", "9AM"
  const match = time12h.match(/^(\d+)(AM|PM)$/);
  if (!match) return time12h;

  const hour = match[1];
  const period = match[2];

  return `${hour}:00 ${period}`;
};

interface TimeSlot {
  id: string;
  startTime: string;
  endTime: { time: string; dayIndicator?: string };
}

export interface CharterTimeProps {
  className?: string;
  onTimeSlotSelect?: (timeSlot: TimeSlot) => void;
  selectedTimeSlot?: string;
  duration?: number;
  minStartTime?: number;
  selectedStartTime?: number; // Hour in 24h format (0-23) to auto-select time slot
  isEveningService?: boolean;
  turnaroundTimeMinutes?: number;
  form?: UseFormReturn<ZForm>;
}

// Helper function to convert 24h to 12h format with day handling
const format12HourWithDay = (
  hour: number,
  baseDate: Date = new Date()
): { time: string; dayIndicator?: string } => {
  const date = new Date(baseDate);

  // Adjust date based on hour overflow
  if (hour >= 24) {
    date.setDate(date.getDate() + Math.floor(hour / 24));
    hour = hour % 24;
  }

  // Format hour to 12h format
  let formattedHour: string;
  if (hour === 0) formattedHour = "12AM";
  else if (hour === 12) formattedHour = "12PM";
  else if (hour > 12) formattedHour = `${hour - 12}PM`;
  else formattedHour = `${hour}AM`;

  // Add day indicator if it's not today
  const today = new Date();
  const isToday = date.toDateString() === today.toDateString();
  const isTomorrow =
    date.toDateString() === new Date(today.getTime() + 24 * 60 * 60 * 1000).toDateString();

  if (isToday) {
    return { time: formattedHour };
  } else if (isTomorrow) {
    return { time: formattedHour, dayIndicator: "next day" };
  } else {
    // More than 2 days, show full date
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    return { time: formattedHour, dayIndicator: `${day}/${month}/${year}` };
  }
};

// Helper function to generate time slots based on duration
const generateTimeSlots = (duration: number = 4, minStartTime?: number): TimeSlot[] => {
  const slots: TimeSlot[] = [];

  // Ensure minStartTime is provided and valid
  if (!minStartTime || minStartTime < 0 || minStartTime > 23) {
    minStartTime = 9; // Default to 9 AM if invalid
  }

  const startHour = minStartTime; // Always start from minStartTime
  const maxStartHour = 23; // Maximum start hour (11 PM)
  const maxSlots = 13; // Maximum number of time slots (excluding "Other" option)

  let slotCount = 0;
  for (let hour = startHour; hour <= maxStartHour && slotCount < maxSlots; hour++) {
    const startTime = format12HourWithDay(hour).time;
    const endTime = format12HourWithDay(hour + duration);

    slots.push({
      id: `slot-${slotCount}`, // Use slotCount as unique ID
      startTime,
      endTime,
    });
    slotCount++;
  }

  // Add "Other" option
  slots.push({ id: "other", startTime: "Other", endTime: { time: "time" } });

  return slots;
};

export default function CharterTime({
  className,
  duration,
  minStartTime,
  selectedStartTime,
  selectedTimeSlot,
  isEveningService = true,
  turnaroundTimeMinutes = 0,
  onTimeSlotSelect,
  form,
}: CharterTimeProps) {
  const [selectedSlot, setSelectedSlot] = useState<string | undefined>(selectedTimeSlot);
  const hasAutoSelectedRef = useRef(false);
  useEffect(() => {
    setSelectedSlot(selectedTimeSlot);
  }, [selectedTimeSlot]);

  // Generate time slots based on duration and minStartTime - memoized to prevent re-renders
  const timeSlots = useMemo(() => {
    return generateTimeSlots(duration, minStartTime);
  }, [duration, minStartTime]);

  // Memoized callback for time slot selection
  const handleTimeSlotSelect = useCallback(
    (timeSlot: TimeSlot) => {
      // Prevent selecting blocked slots or disallowed evening slots
      if (
        isBlockedSlot(timeSlot) ||
        (!isEveningService &&
          timeSlot.id !== "other" &&
          isEveningTimeSlot(parseInt(timeSlot.id, 10)))
      )
        return;

      setSelectedSlot(timeSlot.id);

      // Convert 12h format to 24h format for output
      if (timeSlot.id !== "other") {
        // Convert "3PM" format to "3:00 PM" format first
        const startTimeFormatted = convertToDateFnsFormat(timeSlot.startTime);
        const endTimeFormatted = convertToDateFnsFormat(timeSlot.endTime.time);

        // Convert to 24h format
        const startTime24h = to24Hours(startTimeFormatted);
        const endTime24h = to24Hours(endTimeFormatted);

        const convertedTimeSlot = {
          ...timeSlot,
          startTime: startTime24h,
          endTime: {
            time: endTime24h,
            dayIndicator: timeSlot.endTime.dayIndicator,
          },
        };

        onTimeSlotSelect?.(convertedTimeSlot);
      } else {
        onTimeSlotSelect?.(timeSlot);
      }
    },
    [isEveningService, onTimeSlotSelect]
  );

  // Auto-select time slot based on selectedStartTime and duration
  useEffect(() => {
    // Only run once when selectedStartTime is available and we haven't auto-selected yet
    if (selectedStartTime !== undefined && timeSlots.length > 0 && !hasAutoSelectedRef.current) {
      hasAutoSelectedRef.current = true;

      // Find matching time slot based on selectedStartTime
      const matchingSlot = timeSlots.find((slot) => {
        if (slot.id === "other") return false;

        // Extract hour from slot's startTime for comparison
        // slot.startTime format: "5PM", "12AM", etc.
        const match = slot.startTime.match(/^(\d+)(AM|PM)$/);
        if (!match) return false;

        const slotStartHour = parseInt(match[1], 10);
        const slotPeriod = match[2];

        // Convert slot hour to 24h format for comparison
        let slotHour24 = slotStartHour;
        if (slotPeriod === "PM" && slotStartHour !== 12) {
          slotHour24 += 12;
        } else if (slotPeriod === "AM" && slotStartHour === 12) {
          slotHour24 = 0;
        }

        return slotHour24 === selectedStartTime;
      });

      if (matchingSlot) {
        setSelectedSlot(matchingSlot.id);
        // Trigger onTimeSlotSelect if provided
        if (onTimeSlotSelect) {
          onTimeSlotSelect(matchingSlot);
        }
      }
    }
  }, [selectedStartTime, timeSlots, onTimeSlotSelect]);
  // Helper function to check if time slot is in evening range (6PM - 6AM)
  const isEveningTimeSlot = (hour: number): boolean => {
    return hour >= 18 || hour < 6; // 6PM onwards or before 6AM
  };

  const isBlockedSlot = (slot: TimeSlot): boolean => {
    if (slot.id === "other") return false;

    const parse12hToMinutes = (timeStr: string): number | null => {
      if (!timeStr || /other|time/i.test(timeStr)) return null;
      const m1 = timeStr.match(/^(\d+)(AM|PM)$/i);
      if (m1) {
        let h = parseInt(m1[1], 10);
        const p = m1[2].toUpperCase();
        if (p === "PM" && h !== 12) h += 12;
        if (p === "AM" && h === 12) h = 0;
        return h * 60;
      }
      const m2 = timeStr.match(/^(\d{1,2}):(\d{2}) (AM|PM)$/i);
      if (m2) {
        let h = parseInt(m2[1], 10);
        const min = parseInt(m2[2], 10);
        const p = m2[3].toUpperCase();
        if (p === "PM" && h !== 12) h += 12;
        if (p === "AM" && h === 12) h = 0;
        return h * 60 + min;
      }
      return null;
    };

    const slotStart = parse12hToMinutes(slot.startTime);
    if (slotStart === null) return false;

    const slotEnd = slotStart + (Number(duration) || 0) * 60 + (Number(turnaroundTimeMinutes) || 0);

    const charterDate = form?.watch("charterDate");
    const blocks = (form?.watch("blockDates") as any[])?.filter(
      (b: any) =>
        b?.start &&
        b?.end &&
        (b.start.slice(0, 10) === charterDate || b.end.slice(0, 10) === charterDate)
    );

    return (
      blocks?.some((block: any) => {
        const parseIso = (iso: string) => {
          const d = new Date(iso);
          return d.getHours() * 60 + d.getMinutes();
        };

        const bStart = parseIso(block.start);
        let bEnd = parseIso(block.end);
        if (bEnd <= bStart) bEnd += 24 * 60;

        const normalizedSlotEnd = Math.min(slotEnd, bEnd);

        const overlap = Math.max(0, normalizedSlotEnd - Math.max(slotStart, bStart));
        return overlap > 0;
      }) ?? false
    );
  };

  return (
    <Box className={cn("space-y-4", className)}>
      <Row className="gap-2 flex-wrap pb-2">
        {timeSlots.map((timeSlot: TimeSlot) => {
          // Disable if overlapping block time or evening when evening service is off
          const parseTimeForEveningCheck = (timeStr: string): number => {
            const timeMatch = timeStr.match(/^(\d{1,2})(AM|PM)$/i);
            if (timeMatch) {
              let hours = parseInt(timeMatch[1], 10);
              const period = timeMatch[2].toUpperCase();
              if (period === "PM" && hours !== 12) hours += 12;
              if (period === "AM" && hours === 12) hours = 0;
              return hours;
            }
            return 0;
          };

          const slotHour = parseTimeForEveningCheck(timeSlot.startTime);
          const isDisabled =
            isBlockedSlot(timeSlot) ||
            (!isEveningService && timeSlot.id !== "other" && isEveningTimeSlot(slotHour));

          return (
            <Button
              key={timeSlot.id}
              type="button"
              onClick={() => !isDisabled && handleTimeSlotSelect(timeSlot)}
              disabled={isDisabled}
              className={cn(
                "flex flex-col items-center justify-center min-w-[80px] px-4 py-3 border border-gray-300 rounded-sm text-center transition-colors flex-shrink-0",
                "hover:border-red-500 hover:bg-blue-50 sm:h-auto",
                selectedSlot === timeSlot.id
                  ? "border-red-500 bg-blue-50 text-blue-700"
                  : "bg-white text-gray-700",
                isDisabled && "opacity-50 cursor-not-allowed bg-gray-100 pointer-events-none"
              )}
            >
              <Text className="text-sm font-medium" value={timeSlot.startTime} />
              {timeSlot.id === "other" ? (
                <Text className="text-xs text-gray-500" value="time" />
              ) : (
                <Column className="items-center">
                  <Text className="text-xs text-gray-500" value={`to ${timeSlot.endTime.time}`} />
                  {timeSlot.endTime.dayIndicator && (
                    <Text
                      className="text-[9px] text-gray-500"
                      value={timeSlot.endTime.dayIndicator}
                    />
                  )}
                </Column>
              )}
            </Button>
          );
        })}
      </Row>
    </Box>
  );
}
