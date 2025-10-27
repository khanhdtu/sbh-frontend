import { cn } from "@workspace/ui/lib/utils";
import { Check } from "lucide-react";

type CheckIconProps = {
  className?: string;
};

export const CheckOutlineIcon = ({ className }: CheckIconProps) => {
  return (
    <div
      className={cn("bg-red rounded-full p-1 size-6 flex items-center justify-center", className)}
    >
      <Check className="size-4 text-white" />
    </div>
  );
};
