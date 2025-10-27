import { cn } from "@workspace/ui/lib/utils";
import * as React from "react";

type InputProps = React.ComponentProps<"input"> & {
  start?: React.ReactNode;
  end?: React.ReactNode;
  containerClassName?: string;
};

function Input({ className, containerClassName, type, start, end, ...props }: InputProps) {
  return (
    <div className={cn("relative", containerClassName)}>
      {start && (
        <div
          className={cn(
            "text-input-icon-default top-6.25 absolute left-3 -translate-y-1/2 md:left-6"
          )}
        >
          {start}
        </div>
      )}
      <input
        type={type}
        data-slot="input"
        className={cn(
          "bg-input-background-default border-input-border-default text-input-text-filled border-1 md:text-base",
          "placeholder:text-input-text-placeholder flex h-11 w-full min-w-0 rounded-lg border px-4 py-2.5 outline-none transition-[color,box-shadow] file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium sm:h-12",
          "disabled:bg-input-background-disabled disabled:border-input-border-disabled disabled:text-input-text-disabled disabled:pointer-events-none disabled:cursor-not-allowed",
          "focus:border-input-border-active",
          "read-only:bg-input-background-disabled read-only:border-input-border-disabled read-only:text-input-text-filled",
          "caret-red",
          start && "pl-10 md:pl-18",
          end && "pr-6 md:pr-8",
          "aria-invalid:border-input-error",
          className
        )}
        {...props}
      />
      {end && (
        <div className="text-input-icon-default absolute right-2 top-1/2 -translate-y-1/2">
          {end}
        </div>
      )}
    </div>
  );
}

export { Input };
