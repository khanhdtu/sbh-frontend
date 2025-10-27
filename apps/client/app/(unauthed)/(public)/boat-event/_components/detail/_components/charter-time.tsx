"use client";

import { Button } from "@workspace/ui/components/button";
import { Column as Box } from "@workspace/ui/components/flex";
import { Text } from "@workspace/ui/components/text";
import { cn } from "@workspace/ui/lib/utils";
import { useState } from "react";

interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
}

interface CharterTimeProps {
  className?: string;
  onTimeSlotSelect?: (timeSlot: TimeSlot) => void;
  selectedTimeSlot?: string;
  duration?: number;
  minStartTime?: number;
}

// Helper function to convert 24h to 12h format
const format12Hour = (hour: number): string => {
  if (hour === 0) return "12AM";
  if (hour === 12) return "12PM";
  if (hour > 12) return `${hour - 12}PM`;
  return `${hour}AM`;
};

// Helper function to generate time slots based on duration
const generateTimeSlots = (duration: number = 4, minStartTime?: number): TimeSlot[] => {
  const slots: TimeSlot[] = [];
  const startHour = minStartTime || 9; // Use minStartTime if provided, otherwise start from 9 AM
  const endHour = 23; // End at 11 PM

  for (let hour = startHour; hour <= endHour - duration; hour++) {
    const startTime = format12Hour(hour);
    const endTime = format12Hour(hour + duration);

    slots.push({
      id: hour.toString(),
      startTime,
      endTime,
    });
  }

  // Add "Other" option
  slots.push({ id: "other", startTime: "Other", endTime: "time" });

  return slots;
};

export default function CharterTime({
  className,
  duration,
  minStartTime,
  onTimeSlotSelect,
  selectedTimeSlot,
}: CharterTimeProps) {
  const [selectedSlot, setSelectedSlot] = useState<string | undefined>(selectedTimeSlot);

  // Generate time slots based on duration and minStartTime
  const timeSlots = generateTimeSlots(duration, minStartTime);

  const handleTimeSlotClick = (timeSlot: TimeSlot) => {
    setSelectedSlot(timeSlot.id);
    onTimeSlotSelect?.(timeSlot);
  };

  return (
    <Box className={cn("space-y-4", className)}>
      <div className="flex flex-wrap gap-2 pb-2">
        {timeSlots.map((timeSlot: TimeSlot) => (
          <Button
            key={timeSlot.id}
            onClick={() => handleTimeSlotClick(timeSlot)}
            className={cn(
              "flex flex-col items-center justify-center min-w-[80px] px-4 py-3 border border-gray-300 rounded-sm text-center transition-colors",
              "hover:border-red-500 hover:bg-blue-50",
              selectedSlot === timeSlot.id
                ? "border-red-500 bg-blue-50 text-blue-700"
                : "bg-white text-gray-700"
            )}
          >
            <Text className="text-sm font-medium" value={timeSlot.startTime} />
            <Text
              className="text-xs text-gray-500"
              value={timeSlot.id === "other" ? "time" : `to ${timeSlot.endTime}`}
            />
          </Button>
        ))}
      </div>
    </Box>
  );
}
