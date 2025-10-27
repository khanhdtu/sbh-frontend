import { cn } from "@workspace/ui/lib/utils";
import { type VariantProps, cva } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { ComponentPropsWithRef } from "react";

const spinnerVariants = cva("animate-spin", {
  variants: {
    variant: {
      default: "text-icon-default",
      button: "text-button-white",
    },
    size: {
      sm: "size-4",
      md: "size-8",
      lg: "size-12",
      xl: "size-16",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "md",
  },
});

type SpinnerProps = VariantProps<typeof spinnerVariants>;

interface LoadingOverlayProps extends ComponentPropsWithRef<"div">, SpinnerProps {
  fullScreen?: boolean;
  overlayBgClass?: string;
}

export const LoadingOverlay = ({
  fullScreen = true,
  overlayBgClass = "bg-black/20",
  size,
  variant,
  className,
  ...props
}: LoadingOverlayProps) => {
  return (
    <div
      className={cn(
        "absolute inset-0 flex items-center justify-center z-50",
        overlayBgClass,
        fullScreen && "fixed",
        className
      )}
      {...props}
    >
      <Loader2 color="rgb(212,34,41)" className={cn(spinnerVariants({ size, variant }))} />
    </div>
  );
};
