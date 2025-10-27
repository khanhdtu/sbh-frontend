"use client";

import { Button } from "@workspace/ui/components/button";
import { Popover, PopoverContent, PopoverTrigger } from "@workspace/ui/components/popover";
import { cn } from "@workspace/ui/lib/utils";
import { Clock } from "lucide-react";
import { useState } from "react";

import { SimpleTimePicker } from "./simple-time-picker";

interface TimeSelectProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  duration?: number;
  minDuration?: number;
  onEndTimeChange?: (endTime: string) => void;
  isEveningService?: boolean;
  type?: "start" | "end";
}

export function TimeSelect({
  value,
  onChange,
  placeholder = "Select time",
  className,
  disabled,
  duration,
  minDuration,
  isEveningService = true,
  type,
}: TimeSelectProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Helper function to check if time is within allowed range (6:00 AM - 6:00 PM)
  const isTimeInAllowedRange = (timeString: string): boolean => {
    if (isEveningService) return true; // Allow all times if evening service is enabled

    const timeMatch = timeString.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
    if (!timeMatch) return false;

    const [, hours, period] = timeMatch;
    const hourNum = parseInt(hours);
    const isPM = period.toUpperCase() === "PM";

    // Convert to 24h format for easier comparison
    // let hour24 = hourNum;
    // if (isPM && hourNum !== 12) hour24 += 12;
    // if (!isPM && hourNum === 12) hour24 = 0;

    // Check if time is between 6:00 AM (6) and 6:00 PM (18)
    // Allow PM but only for hours 12-5 (12PM to 5:59PM)
    if (isPM) {
      return hourNum >= 12 && hourNum <= 5; // 12PM to 5:59PM
    } else {
      return hourNum >= 6 && hourNum <= 11; // 6AM to 11:59AM
    }
  };

  const handleTimeChange = (timeString: string) => {
    // Auto-detect type from placeholder if not provided
    const detectedType =
      type ||
      (placeholder.toLowerCase().includes("start")
        ? "start"
        : placeholder.toLowerCase().includes("end")
          ? "end"
          : undefined);

    let adjustedTimeString = timeString;

    // Auto-adjust time if evening service is disabled
    if (!isEveningService) {
      const timeMatch = timeString.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
      if (timeMatch) {
        const [, hours, period] = timeMatch;
        const hourNum = parseInt(hours);
        const isPM = period.toUpperCase() === "PM";

        // Check if placeholder indicates start time
        const isStartTime = detectedType === "start" || placeholder.toLowerCase().includes("start");
        const isEndTime = detectedType === "end" || placeholder.toLowerCase().includes("end");

        if (isStartTime && isPM && hourNum >= 6) {
          // For start time, if PM and >= 6PM, set to 6:00 AM
          adjustedTimeString = "06:00 AM";
        } else if (isStartTime && !isPM && hourNum < 6) {
          // For start time, if AM and < 6AM, set to 6:00 AM
          adjustedTimeString = "06:00 AM";
        } else if (isEndTime && isPM && hourNum > 5) {
          // For end time, if PM and > 5PM, set to 6:00 PM
          adjustedTimeString = "06:00 PM";
        } else if (isEndTime && !isPM && hourNum < 6) {
          // For end time, if AM and < 6AM, set to 6:00 PM
          adjustedTimeString = "06:00 PM";
        }
      }
    }

    // Validate time range if evening service is disabled
    if (!isEveningService && !isTimeInAllowedRange(adjustedTimeString)) {
      return; // Don't allow time outside 6:00 AM - 6:00 PM range
    }

    if (onChange) {
      onChange(adjustedTimeString);
    }
    // Không đóng popover khi thay đổi giá trị
  };

  // Check if should show placeholder
  const shouldShowPlaceholder = !value || value === "00:00";

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-full justify-between text-left font-normal",
            shouldShowPlaceholder && "text-muted-foreground",
            className
          )}
          disabled={disabled}
        >
          {shouldShowPlaceholder ? <span>{placeholder}</span> : value}
          <Clock className="h-4 w-4 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-4" align="start">
        <SimpleTimePicker
          // minStartTime={8}
          value={value}
          onChange={handleTimeChange}
          minValue={minDuration as any}
          maxValue={duration as any}
        />
      </PopoverContent>
    </Popover>
  );
}
