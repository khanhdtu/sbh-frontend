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
}

export function TimeSelect({
  value,
  onChange,
  placeholder = "Select time",
  className,
  disabled,
  duration,
  minDuration,
  onEndTimeChange,
}: TimeSelectProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleTimeChange = (timeString: string) => {
    if (onChange) {
      onChange(timeString);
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
          value={value}
          onChange={handleTimeChange}
          duration={duration}
          minDuration={minDuration}
          onEndTimeChange={onEndTimeChange}
        />
      </PopoverContent>
    </Popover>
  );
}
