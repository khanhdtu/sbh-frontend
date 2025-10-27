"use client";

import * as LabelPrimitive from "@radix-ui/react-label";
import { cn } from "@workspace/ui/lib/utils";
import * as React from "react";

function Label({ className, ...props }: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        "text-input-label text-base font-normal",
        "group-data-[disabled=true]:text-input-text-disabled flex select-none items-center gap-2 text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-50 group-data-[disabled=true]:pointer-events-none",
        className
      )}
      {...props}
    />
  );
}

export { Label };
