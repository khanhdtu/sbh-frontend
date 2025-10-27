"use client";

import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import { cn } from "@workspace/ui/lib/utils";
import { Minus, Plus } from "lucide-react";

type Props = {
  min?: number;
  max?: number;
  className?: string;
  inputClassName?: string;
  inputContainerClassName?: string;
  value?: number;
  isInputAbled?: boolean;
  onChange?: (value: number) => void;
} & React.ComponentProps<typeof Input>;

function NumberBox({
  min = 0,
  max,
  className,
  inputClassName,
  inputContainerClassName,
  value = 0,
  onChange,
  readOnly,
  isInputAbled = true,
  ...props
}: Props) {
  function handleIncrement() {
    const newValue = value + 1;
    if (max !== undefined && newValue > max) return;
    onChange?.(newValue);
  }

  function handleDecrement() {
    const newValue = value - 1;
    if (min !== undefined && newValue < min) return;
    onChange?.(newValue);
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    let newValue = parseInt(e.target.value);
    if (!isNaN(newValue)) {
      if (min !== undefined && newValue < min) newValue = min;
      if (max !== undefined && newValue > max) newValue = max;
      onChange?.(newValue);
    }
  }

  return (
    <div className={cn("flex items-center", className)}>
      <Button
        variant="secondary"
        className="h-10 w-10 rounded-r-none p-0 disabled:border-[rgba(0,0,0,0.15)] disabled:text-[rgba(0,0,0,0.15)] disabled:opacity-100 sm:h-10 sm:w-10"
        onClick={handleDecrement}
        type="button"
        disabled={value <= min || readOnly}
      >
        <Minus className="size-5" />
      </Button>
      <Input
        type="number"
        min={min}
        max={max}
        className={cn(
          "h-10 rounded-none border-l-0 border-r-0 p-2 text-center [appearance:textfield] sm:h-10 sm:w-10",
          "[&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
          "w-fit",
          inputClassName ?? "",
          // Force normal appearance when disabled
          !isInputAbled && "!bg-white !text-black !border-gray-300 !border-l-0 !border-r-0"
        )}
        containerClassName={inputContainerClassName ?? ""}
        value={value}
        onChange={handleInputChange}
        disabled={!isInputAbled}
        {...props}
      />
      <Button
        variant="secondary"
        className="h-10 w-10 rounded-l-none p-0 disabled:border-[rgba(0,0,0,0.15)] disabled:text-[rgba(0,0,0,0.15)] disabled:opacity-100 sm:h-10 sm:w-10"
        onClick={handleIncrement}
        type="button"
        disabled={(max !== undefined && value >= max) || readOnly}
      >
        <Plus className="size-5" />
      </Button>
    </div>
  );
}

export { NumberBox };
