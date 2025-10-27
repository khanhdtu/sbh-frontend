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

type Props = ComponentPropsWithRef<"div"> & VariantProps<typeof spinnerVariants>;

const LoadingSpinner = ({ className, size, variant, ...props }: Props) => {
  return (
    <div className={cn("flex items-center justify-center", className)} {...props}>
      <Loader2 className={spinnerVariants({ size, variant })} />
    </div>
  );
};

export { LoadingSpinner };
