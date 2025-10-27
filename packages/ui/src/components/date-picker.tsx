"use client";

import { Button } from "@workspace/ui/components/button";
import { Calendar } from "@workspace/ui/components/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@workspace/ui/components/popover";
import { TimePeriodSelect, TimePickerInput } from "@workspace/ui/components/time-input";
import { Period } from "@workspace/ui/lib/time";
import { cn } from "@workspace/ui/lib/utils";
import { format } from "date-fns";
import { CalendarIcon, Sparkles } from "lucide-react";
import { useMemo, useRef, useState } from "react";

type DateTimePickerProps = {
  value?: Date;
  onSelect?: (date: Date | undefined) => void;
  dateFormat?: string;
  disabled?: boolean;
  readOnly?: boolean;
  min?: Date;
  max?: Date;
  placeholder?: string;
  includeTime?: boolean;
  className?: string;
  event?: any; // Add event prop
};

export function DatePicker({
  value,
  dateFormat = "MMM d yyyy",
  onSelect,
  disabled,
  readOnly,
  min,
  max,
  placeholder,
  includeTime = false,
  className,
  event, // Add event parameter
}: DateTimePickerProps) {
  return (
    <div className="w-full relative">
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            data-readonly={readOnly}
            className={cn(
              "text-input-text-filled w-full justify-between text-left font-normal",
              className,
              !value && "text-input-text-placeholder",
              "disabled:bg-input-background-disabled disabled:border-input-border-disabled disabled:text-input-text-disabled disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-100 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-2 [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
              "data-[readonly=true]:bg-input-background-disabled data-[readonly=true]:border-input-border-disabled data-[readonly=true]:text-input-text-filled data-[readonly=true]:opacity-100",
              // Add conditional styling for event
              event && "border-red-500 focus:border-red-500 focus:ring-red-500"
            )}
            disabled={disabled || readOnly}
          >
            {value ? format(value, dateFormat) : <span>{placeholder}</span>}
            <CalendarIcon className={cn(event && "text-red-500")} />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto border-x-0 border-y border-[rgba(0,0,0,0.05)] bg-[rgba(245,245,250,1)]">
          <Calendar mode="single" selected={value} onSelect={onSelect} min={min} max={max} />
          {includeTime && <TimePicker className="mt-2" value={value} setValue={onSelect} />}
        </PopoverContent>
      </Popover>
      {event?.name && (
        <div className="text-sm text-red-500 font-medium absolute top-13 left-1 flex items-center gap-2">
          <Sparkles className="size-4" />
          {event.name}
        </div>
      )}
    </div>
  );
}

type TimePickerProps = {
  className?: string;
  value?: Date;
  setValue?: (value: Date) => void;
};

export function TimePicker({ value, setValue, className }: TimePickerProps) {
  const initialPeriod: Period = useMemo(() => {
    if (!value) return "AM";
    const h = value.getHours();
    return h >= 12 ? "PM" : "AM";
  }, [value]);

  const [period, setPeriod] = useState<Period>(initialPeriod);

  const handleDateChange = (date: Date | undefined) => {
    if (date && setValue) setValue(date);
  };

  const minuteRef = useRef<HTMLInputElement>(null);
  const hourRef = useRef<HTMLInputElement>(null);
  const secondRef = useRef<HTMLInputElement>(null);
  const periodRef = useRef<HTMLButtonElement>(null);

  return (
    <div className={cn("m-1 flex items-center justify-center gap-2", className)}>
      <TimePickerInput
        picker="12hours"
        period={period}
        date={value}
        setDate={handleDateChange}
        ref={hourRef}
        onRightFocus={() => minuteRef.current?.focus()}
      />
      <TimePickerInput
        picker="minutes"
        id="minutes12"
        date={value}
        setDate={handleDateChange}
        ref={minuteRef}
        onLeftFocus={() => hourRef.current?.focus()}
        onRightFocus={() => secondRef.current?.focus()}
      />
      <TimePeriodSelect
        period={period}
        setPeriod={setPeriod}
        date={value}
        setDate={handleDateChange}
        ref={periodRef}
        onLeftFocus={() => secondRef.current?.focus()}
      />
    </div>
  );
}
