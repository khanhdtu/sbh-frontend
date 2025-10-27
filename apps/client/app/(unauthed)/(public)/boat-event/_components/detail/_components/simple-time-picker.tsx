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
  duration?: number;
  minDuration?: number;
  onChange?: (value: string) => void;
  onEndTimeChange?: (endTime: string) => void;
}

export function SimpleTimePicker({
  value,
  onChange,
  className,
  duration,
  minDuration,
  onEndTimeChange,
}: SimpleTimePickerProps) {
  const [hours, setHours] = useState(() => {
    if (!value || value === "00:00") return "";
    const time = value.replace(/\s*(AM|PM)/i, "");
    const [h] = time.split(":").map(Number);
    return h ? h.toString().padStart(2, "0") : "";
  });

  const [minutes, setMinutes] = useState(() => {
    if (!value || value === "00:00") return "";
    const time = value.replace(/\s*(AM|PM)/i, "");
    const [, m] = time.split(":").map(Number);
    return m ? m.toString().padStart(2, "0") : "";
  });

  const [period, setPeriod] = useState<"AM" | "PM">(() => {
    if (!value || value === "00:00") return "AM";
    return value.toLowerCase().includes("pm") ? "PM" : "AM";
  });

  // Watch for duration changes and update end time
  useEffect(() => {
    const effectiveDuration = minDuration || duration;
    if (effectiveDuration && onEndTimeChange && hours && minutes) {
      const hourNum = parseInt(hours);
      const minuteNum = parseInt(minutes);

      if (hourNum >= 0 && hourNum <= 12 && minuteNum >= 0 && minuteNum <= 59) {
        const startHour24 = convertTo24Hour(hourNum, period);
        const endHour24 = startHour24 + effectiveDuration;

        // Handle day overflow (if end time goes past midnight)
        const adjustedEndHour = endHour24 > 23 ? endHour24 - 24 : endHour24;
        const endTimeString = format12Hour(adjustedEndHour, minuteNum);

        onEndTimeChange(endTimeString);
      }
    }
  }, [duration, minDuration, hours, minutes, period, onEndTimeChange]);

  const handleHoursChange = (newHours: string) => {
    setHours(newHours);
    updateTime(newHours, minutes, period);
  };

  const handleMinutesChange = (newMinutes: string) => {
    setMinutes(newMinutes);
    updateTime(hours, newMinutes, period);
  };

  const handlePeriodChange = (newPeriod: "AM" | "PM") => {
    setPeriod(newPeriod);
    updateTime(hours, minutes, newPeriod);
  };

  // Helper function to convert 12h to 24h
  const convertTo24Hour = (hour: number, period: "AM" | "PM"): number => {
    if (period === "AM") {
      return hour === 12 ? 0 : hour;
    } else {
      return hour === 12 ? 12 : hour + 12;
    }
  };

  // Helper function to convert 24h to 12h format with minutes
  const format12Hour = (hour: number, minute: number): string => {
    const minuteStr = minute.toString().padStart(2, "0");
    if (hour === 0) return `12:${minuteStr} AM`;
    if (hour === 12) return `12:${minuteStr} PM`;
    if (hour > 12) return `${hour - 12}:${minuteStr} PM`;
    return `${hour}:${minuteStr} AM`;
  };

  const updateTime = (h: string, m: string, p: "AM" | "PM") => {
    if (h && m && onChange) {
      const hourNum = parseInt(h);
      const minuteNum = parseInt(m);

      if (hourNum >= 0 && hourNum <= 12 && minuteNum >= 0 && minuteNum <= 59) {
        const timeString = `${h.padStart(2, "0")}:${m.padStart(2, "0")} ${p}`;
        onChange(timeString);

        // Generate end time based on duration
        const effectiveDuration = minDuration || duration;
        if (effectiveDuration && onEndTimeChange) {
          const startHour24 = convertTo24Hour(hourNum, p);
          const endHour24 = startHour24 + effectiveDuration;

          // Handle day overflow (if end time goes past midnight)
          const adjustedEndHour = endHour24 > 23 ? endHour24 - 24 : endHour24;
          const endTimeString = format12Hour(adjustedEndHour, minuteNum);

          onEndTimeChange(endTimeString);
        }
      }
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
          if (val === "" || (parseInt(val) >= 0 && parseInt(val) <= 12)) {
            setHours(val);
          }
        }}
        onKeyUp={(e) => {
          const val = e.currentTarget.value.replace(/\D/g, "").slice(0, 2);
          if (val === "" || (parseInt(val) >= 0 && parseInt(val) <= 12)) {
            handleHoursChange(val);
          }
        }}
        onBlur={() => {
          if (hours) {
            handleHoursChange(hours.padStart(2, "0"));
          }
        }}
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
          if (val === "" || (parseInt(val) >= 0 && parseInt(val) <= 59)) {
            setMinutes(val);
          }
        }}
        onKeyUp={(e) => {
          const val = e.currentTarget.value.replace(/\D/g, "").slice(0, 2);
          if (val === "" || (parseInt(val) >= 0 && parseInt(val) <= 59)) {
            handleMinutesChange(val);
          }
        }}
        onBlur={() => {
          if (minutes) {
            handleMinutesChange(minutes.padStart(2, "0"));
          }
        }}
        className="w-14 h-9 text-center text-sm"
        maxLength={2}
      />
      <Select value={period} onValueChange={(value: "AM" | "PM") => handlePeriodChange(value)}>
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
