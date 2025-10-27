import { cn } from "@workspace/ui/lib/utils";
import { ComponentPropsWithoutRef } from "react";

type Props = ComponentPropsWithoutRef<"div">;
export default function Forbidden({ className, ...props }: Props) {
  return (
    <div
      className={cn("flex h-full w-full flex-col items-center justify-center", className)}
      {...props}
    >
      <h1 className="text-2xl font-semibold">Forbidden</h1>
      <p className="text-sm text-neutral-gray">You are not authorized to access this page.</p>
    </div>
  );
}
