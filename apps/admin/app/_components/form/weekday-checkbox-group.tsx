import { days, months } from "@admin/app/utils/time";
import { Checkbox } from "@workspace/ui/components/checkbox";
import { Label } from "@workspace/ui/components/label";
import { cn } from "@workspace/ui/lib/utils";
import { ComponentProps } from "react";

type Props = {
  value: string[];
  onChange: (value: string[]) => void;
  readOnly?: boolean;
  className?: string;
} & Omit<ComponentProps<"div">, "onChange">;

export function WeekdayCheckboxGroup({ value, onChange, className, readOnly, ...props }: Props) {
  const handleChange = (item: string, checked: boolean) => {
    if (checked) {
      onChange([...value, item]);
    } else {
      onChange(value.filter((value) => value !== item));
    }
  };

  return (
    <div className={cn("grid grid-cols-[repeat(auto-fill,120px)] gap-4", className)} {...props}>
      {days.map((item) => (
        <div className="flex items-center space-x-2" key={`${item.id}-${item.value}`}>
          <Checkbox
            id={item.id}
            checked={value.includes(item.id)}
            onCheckedChange={(checked) => handleChange(item.id, checked as boolean)}
            disabled={readOnly}
          />

          <Label className="text-input-text-filled" htmlFor={item.id}>
            {item.value}
          </Label>
        </div>
      ))}
    </div>
  );
}

export function MonthCheckboxGroup({ value, onChange, className, readOnly, ...props }: Props) {
  const handleChange = (item: string, checked: boolean) => {
    if (checked) {
      onChange([...value, item]);
    } else {
      onChange(value.filter((value) => value !== item));
    }
  };

  return (
    <div
      className={cn("grid grid-cols-[repeat(auto-fill,120px)] max-w-[800px] gap-4", className)}
      {...props}
    >
      {months.map((item) => (
        <div className="flex items-center space-x-2" key={`${item.id}-${item.value}`}>
          <Checkbox
            id={item.id}
            checked={value.includes(item.id)}
            onCheckedChange={(checked) => handleChange(item.id, checked as boolean)}
            disabled={readOnly}
          />

          <Label className="text-input-text-filled" htmlFor={item.id}>
            {item.value}
          </Label>
        </div>
      ))}
    </div>
  );
}
