import { Separator } from "@workspace/ui/components/separator";
import { cn } from "@workspace/ui/lib/utils";
import { cva } from "class-variance-authority";
import { Check, FileText, Ship } from "lucide-react";
import { Fragment } from "react";

const iconVariants = cva("rounded-full border-2 p-2 [&_svg]:shrink-0 [&_svg]:size-5", {
  variants: {
    passed: {
      true: "border-red bg-red [&_svg]:text-white",
      false: null,
    },
    current: {
      true: "border-red [&_svg]:text-red",
      false: null,
    },
    ahead: {
      true: "border-neutral-gray [&_svg]:text-neutral-gray",
      false: null,
    },
  },
});

const labelVariants = cva("", {
  variants: {
    passed: {
      true: "text-red",
      false: null,
    },
    current: {
      true: "text-red",
      false: null,
    },
    ahead: {
      true: "text-neutral-gray",
      false: null,
    },
  },
});

interface Props {
  currentStep: number;
}
export function StepProgress({ currentStep }: Props) {
  const steps = [
    { label: "Booking Information", icon: FileText, step: 1 },
    { label: "Services", icon: Ship, step: 2 },
    { label: "Confirmation", icon: Check, step: 3 },
  ];

  function getVariantFromStep({
    currentStep,
    step,
  }: Record<"currentStep" | "step", number>): Record<"passed" | "current" | "ahead", boolean> {
    return {
      passed: currentStep > step,
      current: currentStep === step,
      ahead: currentStep < step,
    };
  }

  return (
    <div className="flex items-center gap-2">
      {steps.map(({ step, icon: Icon, label }, index) => (
        <Fragment key={step}>
          <div className="flex select-none items-center gap-2">
            <div className={iconVariants(getVariantFromStep({ currentStep, step }))}>
              {getVariantFromStep({ currentStep, step }).passed ? <Check /> : <Icon />}
            </div>
            <span className={labelVariants(getVariantFromStep({ currentStep, step }))}>
              {label}
            </span>
          </div>
          {index + 1 !== steps.length ? (
            <Separator
              orientation="horizontal"
              className={cn(
                "w-auto flex-1",
                getVariantFromStep({ currentStep, step: index + 1 }).passed && "bg-red"
              )}
            />
          ) : null}
        </Fragment>
      ))}
    </div>
  );
}
