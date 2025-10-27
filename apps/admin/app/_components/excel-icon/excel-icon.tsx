import { cn } from "@workspace/ui/lib/utils";
import Image from "next/image";

type ExcelIconProps = React.ComponentProps<"div">;

export function ExcelIcon({ className, ...props }: ExcelIconProps) {
  return (
    <div className={cn("flex items-center gap-2", className)} {...props}>
      <Image src="/excel-icon.png" alt="Excel" width={24} height={24} />
    </div>
  );
}
