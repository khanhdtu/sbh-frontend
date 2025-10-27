"use client";

import { Button } from "@workspace/ui/components/button";
import { Text } from "@workspace/ui/components/text";
import { cn } from "@workspace/ui/lib/utils";
import { ArrowRight } from "lucide-react";

interface ButtonWrapperProps {
  className?: string;
  buttonText?: string;
  description?: string;
  onClick?: () => void;
  disabled?: boolean;
}

export function ButtonWrapper({
  className,
  buttonText = "Book Now",
  description = "Your card will not be charged at this moment, but a credit/debit card is required for new customers.",
  onClick,
  disabled = false,
}: ButtonWrapperProps) {
  return (
    <div className={cn("flex flex-col space-y-2.5", className)}>
      <Button
        onClick={onClick}
        disabled={disabled}
        className={cn(
          "w-full h-[54px] bg-red-600 hover:bg-red-700",
          "text-white font-medium text-base leading-7",
          "rounded-lg border-0 shadow-none",
          "flex items-center justify-center gap-1.5",
          "transition-colors duration-200",
          "disabled:bg-gray-400 disabled:cursor-not-allowed"
        )}
      >
        <Text value={buttonText} className="text-white text-base leading-7" />
        <ArrowRight className="w-6 h-6 text-white" />
      </Button>

      <Text value={description} className="text-gray-600 text-sm leading-5 text-center" />
    </div>
  );
}
