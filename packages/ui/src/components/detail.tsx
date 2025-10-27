import { cn } from "@workspace/ui/lib/utils";

type Props = {
  label: string;
  value: string;
  className?: {
    root?: string;
    label?: string;
    value?: string;
  };
};

export function Detail({ label, value, className, ...props }: Props) {
  return (
    <div className={cn("flex w-full", className?.root)} {...props}>
      <p className={cn("text-input-label w-1/3 text-base font-medium", className?.label)}>
        {label}
      </p>
      <p className={cn("text-input-text-filled w-2/3 text-base font-medium", className?.value)}>
        {value}
      </p>
    </div>
  );
}
