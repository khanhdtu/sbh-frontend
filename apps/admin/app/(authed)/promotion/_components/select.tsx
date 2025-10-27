"use client";

import * as Popover from "@radix-ui/react-popover";
import { VesselOption } from "@workspace/schemas/vessel/vessel";
import { ChevronsUpDown, X } from "lucide-react";
import * as React from "react";

type Option = {
  label: string;
  value: string;
};

interface MultiSelectProps {
  options: Option[];
  value: VesselOption[];
  onChange: (value: VesselOption[]) => void;
  placeholder?: string;
}

export function MultiSelect({
  options,
  value,
  onChange,
  placeholder = "Select...",
}: MultiSelectProps) {
  const toggleValue = (opt: Option) => {
    const exists = value.some((v) => v.id === opt.value);
    if (exists) {
      onChange(value.filter((v) => v.id !== opt.value));
    } else {
      onChange([...value, { id: opt.value, vesselName: opt.label }]);
    }
  };

  const removeValue = (id: string) => {
    onChange(value.filter((v) => v.id !== id));
  };

  // giữ nguyên cast "as any"
  const PopoverRoot = Popover.Root as any;
  const PopoverTrigger = Popover.Trigger as any;
  const PopoverContent = Popover.Content as any;

  return (
    <PopoverRoot>
      <PopoverTrigger asChild>
        <div className="relative w-full h-11 flex flex-wrap items-center gap-1 px-2 py-1 rounded-md border border-input-border-default bg-white cursor-pointer">
          {value.length > 0 ? (
            value.map((val) => (
              <span
                key={val.id}
                className="flex items-center gap-1 bg-white text-[#D32229] text-sm px-3 py-1 rounded border border-[#D32229]"
              >
                {val.vesselName}
                <X
                  className="w-3 h-3 cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeValue(val.id);
                  }}
                />
              </span>
            ))
          ) : (
            <span className="text-gray-400 text-sm">{placeholder}</span>
          )}
          <ChevronsUpDown className="h-4 w-4 ml-auto opacity-50" />
        </div>
      </PopoverTrigger>

      <PopoverContent
        className="relative w-[var(--radix-popover-trigger-width)] rounded-md border bg-white shadow-md p-2 z-10"
        sideOffset={4}
      >
        <div className="max-h-60 overflow-y-auto">
          {options.map((opt) => {
            const isSelected = value.some((v) => v.id === opt.value);
            return (
              <label
                key={opt.value}
                className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm cursor-pointer hover:bg-gray-50 ${
                  isSelected ? "bg-red-50" : ""
                }`}
              >
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => toggleValue(opt)}
                  className="w-4 h-4 border-gray-300 accent-red-600"
                />
                <span>{opt.label}</span>
              </label>
            );
          })}
        </div>
      </PopoverContent>
    </PopoverRoot>
  );
}
