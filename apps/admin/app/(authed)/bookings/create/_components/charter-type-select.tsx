"use client";

import { FormControl } from "@workspace/ui/components/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";

interface CharterTypeSelectProps {
  onValueChange: (value: string) => void;
  value: string;
  className?: string;
}

export const CharterTypeSelectOptions = [
  {
    label: "Private Charter",
    value: "PRIVATE_CHARTER",
  },
  {
    label: "Ticketed Charter",
    value: "TICKETED_CHARTER",
  },
  {
    label: "Package",
    value: "PACKAGE",
  },
];

export function CharterTypeSelect({ 
  onValueChange, 
  value,
  className,
}: CharterTypeSelectProps) {

  return (
    <Select onValueChange={onValueChange} value={value}>
      <FormControl>
        <SelectTrigger className={className}>
          <SelectValue placeholder="Select charter type" />
        </SelectTrigger>
      </FormControl>
      <SelectContent>
        {CharterTypeSelectOptions.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
} 