"use client";

import { Input } from "@workspace/ui/components/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { cn } from "@workspace/ui/lib/utils";
import { useEffect, useState } from "react";

interface SimpleTimePickerProps {
  className?: string;
  value?: string;
  onChange?: (value: string) => void;
  minValue?: number; // Hour number (0-23)
  maxValue?: number; // Hour number (0-23)
  charterDuration?: number;
}

export function SimpleTimePicker({
  value,
  onChange,
  className,
  minValue,
  maxValue,
  charterDuration = 0,
}: SimpleTimePickerProps) {
  // Calculate adjusted values based on charterDuration
  const adjustedMinValue = minValue !== undefined ? minValue + charterDuration : undefined;
  const adjustedMaxValue = maxValue !== undefined ? maxValue + charterDuration : undefined;

  const [hours, setHours] = useState(() => {
    if (!value || typeof value !== "string") return "";
    const time = value.replace(/\s*(AM|PM)/i, "");
    const [h] = time.split(":").map(Number);
    const result = h !== undefined && h !== null ? h.toString().padStart(2, "0") : "";
    return result;
  });

  const [minutes, setMinutes] = useState(() => {
    if (!value || typeof value !== "string") return "";
    const time = value.replace(/\s*(AM|PM)/i, "");
    const [, m] = time.split(":").map(Number);
    return m !== undefined && m !== null ? m.toString().padStart(2, "0") : "";
  });

  const [period, setPeriod] = useState<"AM" | "PM">(() => {
    if (!value || typeof value !== "string" || value === "00:00") return "AM";
    return value.toLowerCase().includes("pm") ? "PM" : "AM";
  });

  // Update state when value prop changes
  useEffect(() => {
    if (value && typeof value === "string") {
      const time = value.replace(/\s*(AM|PM)/i, "");
      const [h, m] = time.split(":").map(Number);

      const newHours = h !== undefined && h !== null ? h.toString().padStart(2, "0") : "";
      const newMinutes = m !== undefined && m !== null ? m.toString().padStart(2, "0") : "";
      const newPeriod = value.toLowerCase().includes("pm") ? "PM" : "AM";

      setHours(newHours);
      setMinutes(newMinutes);
      setPeriod(newPeriod);
    }
  }, [value]);

  // Apply constraints on initial value
  useEffect(() => {
    if (
      value &&
      hours &&
      minutes &&
      (adjustedMinValue !== undefined || adjustedMaxValue !== undefined)
    ) {
      const adjusted = getClosestValidTime(hours, minutes, period);
      if (adjusted.hours !== hours || adjusted.period !== period) {
        setHours(adjusted.hours);
        setPeriod(adjusted.period);
        updateTime(adjusted.hours, adjusted.minutes, adjusted.period);
      }
    }
  }, [value, adjustedMinValue, adjustedMaxValue]);

  // Helper function to convert 12h to 24h
  const convertTo24Hour = (hour: number, period: "AM" | "PM"): number => {
    if (period === "AM") {
      return hour === 12 ? 0 : hour;
    } else {
      return hour === 12 ? 12 : hour + 12;
    }
  };

  // Helper function to convert 24h to 12h format
  const convertTo12Hour = (hour24: number): { hour: number; period: "AM" | "PM" } => {
    if (hour24 === 0) return { hour: 12, period: "AM" };
    if (hour24 === 12) return { hour: 12, period: "PM" };
    if (hour24 > 12) return { hour: hour24 - 12, period: "PM" };
    return { hour: hour24, period: "AM" };
  };

  // Helper function to check if time is within constraints
  const isTimeWithinConstraints = (h: string, m: string, p: "AM" | "PM"): boolean => {
    if (!h || !m) return true;

    const hourNum = parseInt(h);
    const minuteNum = parseInt(m);

    if (hourNum < 1 || hourNum > 12 || minuteNum < 0 || minuteNum > 59) {
      return false;
    }

    const currentHour24 = convertTo24Hour(hourNum, p);

    if (adjustedMinValue !== undefined && currentHour24 < adjustedMinValue) {
      return false;
    }

    if (adjustedMaxValue !== undefined && currentHour24 > adjustedMaxValue) {
      return false;
    }

    return true;
  };

  // Helper function to get the closest valid time within constraints
  const getClosestValidTime = (
    h: string,
    m: string,
    p: "AM" | "PM"
  ): { hours: string; minutes: string; period: "AM" | "PM" } => {
    if (!h || !m) return { hours: h, minutes: m, period: p };

    let hourNum = parseInt(h);
    const minuteNum = parseInt(m);
    let period = p;

    // Handle special case for "00:00" - treat as 12:00 AM
    if (hourNum === 0) {
      hourNum = 12;
      period = "AM";
    }

    if (hourNum < 1 || hourNum > 12 || minuteNum < 0 || minuteNum > 59) {
      return { hours: h, minutes: m, period: p };
    }

    const currentHour24 = convertTo24Hour(hourNum, period);
    let adjustedHour24 = currentHour24;

    // Apply min constraint
    if (adjustedMinValue !== undefined && currentHour24 < adjustedMinValue) {
      adjustedHour24 = adjustedMinValue;
    }

    // Apply max constraint
    if (adjustedMaxValue !== undefined && currentHour24 > adjustedMaxValue) {
      adjustedHour24 = adjustedMaxValue;
    }

    const { hour, period: newPeriod } = convertTo12Hour(adjustedHour24);

    return {
      hours: hour.toString().padStart(2, "0"),
      minutes: m,
      period: newPeriod,
    };
  };

  const updateTime = (h: string, m: string, p: "AM" | "PM") => {
    if (!h || !m) return;

    const hourNum = parseInt(h);
    const minuteNum = parseInt(m);

    if (hourNum < 1 || hourNum > 12 || minuteNum < 0 || minuteNum > 59) {
      return;
    }

    const timeString = `${h.padStart(2, "0")}:${m.padStart(2, "0")} ${p}`;

    if (onChange) {
      onChange(timeString);
    }
  };

  const handleHoursChange = (newHours: string) => {
    const hourNum = parseInt(newHours);

    // Allow normal input (1-12) or empty
    if ((hourNum >= 1 && hourNum <= 12) || newHours === "") {
      setHours(newHours);

      // Only update time if we have both hours and minutes
      if (newHours && minutes) {
        // Check if the new time is within constraints
        if (isTimeWithinConstraints(newHours, minutes, period)) {
          updateTime(newHours, minutes, period);
        } else {
          // Get the closest valid time and update
          const adjusted = getClosestValidTime(newHours, minutes, period);
          setHours(adjusted.hours);
          setPeriod(adjusted.period);
          updateTime(adjusted.hours, adjusted.minutes, adjusted.period);
        }
      }
    }
  };

  const handleMinutesChange = (newMinutes: string) => {
    const minuteNum = parseInt(newMinutes);

    if ((minuteNum >= 0 && minuteNum <= 59) || newMinutes === "") {
      setMinutes(newMinutes);

      // Only update time if we have both hours and minutes
      if (newMinutes && hours) {
        // Check if the new time is within constraints
        if (isTimeWithinConstraints(hours, newMinutes, period)) {
          updateTime(hours, newMinutes, period);
        } else {
          // Get the closest valid time and update
          const adjusted = getClosestValidTime(hours, newMinutes, period);
          setHours(adjusted.hours);
          setPeriod(adjusted.period);
          updateTime(adjusted.hours, adjusted.minutes, adjusted.period);
        }
      }
    }
  };

  const handlePeriodChange = (newPeriod: "AM" | "PM") => {
    setPeriod(newPeriod);

    // Check and adjust values when period changes
    if (hours && minutes) {
      // Check if the new time is within constraints
      if (isTimeWithinConstraints(hours, minutes, newPeriod)) {
        updateTime(hours, minutes, newPeriod);
      } else {
        // Get the closest valid time and update
        const adjusted = getClosestValidTime(hours, minutes, newPeriod);
        setHours(adjusted.hours);
        setPeriod(adjusted.period);
        updateTime(adjusted.hours, adjusted.minutes, adjusted.period);
      }
    } else {
      updateTime(hours, minutes, newPeriod);
    }
  };

  const handleHoursBlur = () => {
    if (hours && minutes) {
      const adjusted = getClosestValidTime(hours, minutes, period);
      setHours(adjusted.hours);
      setPeriod(adjusted.period);
      updateTime(adjusted.hours, adjusted.minutes, adjusted.period);
    }
  };

  const handleMinutesBlur = () => {
    if (hours && minutes) {
      const adjusted = getClosestValidTime(hours, minutes, period);
      setHours(adjusted.hours);
      setPeriod(adjusted.period);
      updateTime(adjusted.hours, adjusted.minutes, adjusted.period);
    }
  };

  const handlePeriodBlur = () => {
    if (hours && minutes) {
      const adjusted = getClosestValidTime(hours, minutes, period);
      setHours(adjusted.hours);
      setPeriod(adjusted.period);
      updateTime(adjusted.hours, adjusted.minutes, adjusted.period);
    }
  };

  return (
    <div className={cn("flex items-center gap-2 min-w-[140px]", className)}>
      <Input
        type="text"
        placeholder="00"
        value={hours}
        onChange={(e) => {
          const val = e.target.value.replace(/\D/g, "").slice(0, 2);
          handleHoursChange(val);
        }}
        onKeyUp={(e) => {
          const val = e.currentTarget.value.replace(/\D/g, "").slice(0, 2);
          handleHoursChange(val);
        }}
        onBlur={handleHoursBlur}
        className="w-14 h-9 text-center text-sm"
        maxLength={2}
      />
      <span className="text-gray-500 text-sm">:</span>
      <Input
        type="text"
        placeholder="00"
        value={minutes}
        onChange={(e) => {
          const val = e.target.value.replace(/\D/g, "").slice(0, 2);
          handleMinutesChange(val);
        }}
        onKeyUp={(e) => {
          const val = e.currentTarget.value.replace(/\D/g, "").slice(0, 2);
          handleMinutesChange(val);
        }}
        onBlur={handleMinutesBlur}
        className="w-14 h-9 text-center text-sm"
        maxLength={2}
      />
      <Select
        value={period}
        onValueChange={(value: "AM" | "PM") => handlePeriodChange(value)}
        onOpenChange={(open) => {
          if (!open) {
            handlePeriodBlur();
          }
        }}
      >
        <SelectTrigger className="w-20 h-9 text-sm">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="AM">AM</SelectItem>
          <SelectItem value="PM">PM</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
