import { api } from "@admin/trpc/react";
import { PageOptions } from "@workspace/schemas/content/other-post";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { useMemo } from "react";

type Props = {
  onChange: (value: string) => void;
  value?: string;
  readOnly?: boolean;
};

export default function OtherTypeSelect({ onChange, value, readOnly }: Props) {
  const { data: usedTypes, isLoading } = api.otherPost.getTypeUsed.useQuery();

  const availableTypes = useMemo(() => {
    return PageOptions.map((option) => ({
      ...option,
      disabled: usedTypes?.some((used) => used.type === option.value),
    }));
  }, [usedTypes]);

  return isLoading ? (
    <Skeleton className="h-12 w-full" />
  ) : (
    <Select
      onValueChange={(value) => {
        onChange(value);
      }}
      value={value?.toString() ?? ""}
      readOnly={readOnly}
    >
      <SelectTrigger className="w-full">
        <SelectValue placeholder="Select a page" />
      </SelectTrigger>
      <SelectContent>
        {availableTypes.map((option) => (
          <SelectItem key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
