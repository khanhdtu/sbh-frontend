"use client";

import { cn } from "@workspace/ui/lib/utils";
import { useEffect, useState } from "react";

function Textarea({
  className,
  charCountClassName,
  maxLength,
  ...props
}: React.ComponentProps<"textarea"> & {
  charCountClassName?: string;
}) {
  const [charCount, setCharCount] = useState(props.defaultValue?.toString().length || 0);

  useEffect(() => {
    if (props.value !== undefined) {
      setCharCount(String(props.value).length);
    }
  }, [props.value]);

  return (
    <div className="relative w-full">
      <textarea
        data-slot="textarea"
        className={cn(
          "bg-input-background-default border-input-border-default text-input-text-filled border-1 md:text-base",
          "placeholder:text-input-text-placeholder field-sizing-content flex w-full min-w-0 rounded-lg border px-4 py-2.5 outline-none transition-[color,box-shadow] file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium sm:h-12 md:px-5",
          "disabled:bg-input-background-disabled disabled:border-input-border-disabled disabled:text-input-text-disabled disabled:pointer-events-none disabled:cursor-not-allowed",
          "focus:border-input-border-active",
          "aria-invalid:border-input-error",
          "read-only:bg-input-background-disabled read-only:border-input-border-disabled read-only:text-input-text-filled",
          className
        )}
        maxLength={maxLength}
        {...props}
      />
      <div className={cn("absolute bottom-2 right-4 text-xs text-black/50", charCountClassName)}>
        ({charCount}
        {maxLength ? `/${maxLength}` : ""})
      </div>
    </div>
  );
}

export { Textarea };
