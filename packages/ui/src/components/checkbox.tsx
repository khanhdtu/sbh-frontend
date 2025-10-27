"use client";

import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { cn } from "@workspace/ui/lib/utils";
import { CheckIcon } from "lucide-react";
import * as React from "react";

function Checkbox({ className, ...props }: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "border-checkbox-border-uncheck data-[state=checked]:bg-checkbox-fill-checked data-[state=checked]:text-checkbox-check text-checkbox-check peer rounded-sm data-[state=checked]:border-none",
        "hover:border-red",
        "focus-visible:border-ring focus-visible:ring-ring/50 size-4 shrink-0",
        "shadow-xs border outline-none transition-shadow focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="flex items-center justify-center text-current transition-none"
      >
        <CheckIcon className="size-3.5" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
