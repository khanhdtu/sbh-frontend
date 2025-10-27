import { cn } from "@workspace/ui/lib/utils";
import Image from "next/image";

type AdminLogoProps = React.ComponentProps<"div">;

export function AdminLogo({ className, ...props }: AdminLogoProps) {
  return (
    <div className={cn("flex items-center gap-2", className)} {...props}>
      <Image src="/logo/logo-icon-only.png" alt="Logo" width={45} height={54} />
      <div className="flex flex-col">
        <div className="text-red font-inter text-base font-bold">Sydney Boat Hire</div>
        <div className="text-red font-inter text-sm">Admin Portal</div>
      </div>
    </div>
  );
}
