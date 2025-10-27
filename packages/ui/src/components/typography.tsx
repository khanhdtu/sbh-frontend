import { Slot } from "@radix-ui/react-slot";
import { cn } from "@workspace/ui/lib/utils";

export function TypographyTitle({
  className,
  asChild = false,
  ...props
}: React.ComponentProps<"h2"> & {
  asChild?: boolean;
}) {
  const Comp = asChild ? Slot : "h2";

  return (
    <Comp
      className={cn(
        "text-red font-staatliches scroll-m-20 pb-2 text-4xl first:mt-0 lg:text-5xl",
        className
      )}
      {...props}
    />
  );
}

export function TypographySpanRed({ children }: { children: React.ReactNode }) {
  return <span className="text-red">{children}</span>;
}
