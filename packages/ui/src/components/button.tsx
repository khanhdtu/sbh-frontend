import { Slot } from "@radix-ui/react-slot";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import { cn } from "@workspace/ui/lib/utils";
import { type VariantProps, cva } from "class-variance-authority";
import * as React from "react";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium transition-all hover:cursor-pointer disabled:pointer-events-none disabled:opacity-40 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring",
  {
    variants: {
      variant: {
        default: "bg-button-red text-button-white hover:bg-button-red-hover",
        secondary:
          "bg-white border-1 border-button-red text-button-red hover:bg-button-red-hover hover:text-button-white",
        outline:
          "bg-white border-1 border-button-light-grey hover:bg-button-light-grey hover:border-button-light-grey-hover",
        ghost: "",
        icon: "text-icon-default hover:text-icon-hover-active",
        table: "text-neutral-gray text-base font-normal bg-transparent",
        file: "bg-white border-1 border-button-red border-dashed text-button-red hover:bg-button-red-hover hover:text-button-white hover:border-solid",
        tab: "text-nav-text-default data-[state=active]:text-nav-active data-[state=active]:bg-nav-background-default data-[state=active]:border-x data-[state=active]:border-t data-[state=active]:border-nav-stroke",
        editor: "bg-transparent text-[rgba(33,37,41,1)] hover:bg-[rgba(222,226,230,1)]",
        tertiary: "bg-transparent text-button-red hover:underline",
      },
      size: {
        // m size is default
        default: "h-11 sm:h-12 px-6 rounded-lg font-medium text-sm sm:text-base",
        xs: "h-9 rounded-md px-4 text-xl font-medium text-base",
        sm: "h-9 rounded-md px-5 text-xl font-medium text-base",
        lg: "h-12 sm:h-13.5 rounded-lg px-6 text-sm sm:text-xl",
        icon: "p-1 rounded-full",
        table: "h-7",
        tab: "w-fit h-fit px-4 py-3 font-normal rounded-t-xl data-[state=active]:font-medium",
        editor: "h-10 rounded-md px-4 text-sm font-medium",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  }
);

type LoadingButtonProps = ButtonProps & {
  isLoading?: boolean;
  disabled?: boolean;
};

const LoadingButton = React.forwardRef<HTMLButtonElement, LoadingButtonProps>(
  (
    { className, variant, size, asChild = false, isLoading = false, disabled = false, ...props },
    ref
  ) => {
    return (
      <Button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
        disabled={isLoading || disabled}
      >
        {isLoading && <LoadingSpinner size="md" variant="button" />}
        {props.children}
      </Button>
    );
  }
);

// @ts-expect-error type override
Button.displayName = "Button";

// @ts-expect-error type override
LoadingButton.displayName = "LoadingButton";
export { Button, buttonVariants, LoadingButton };
