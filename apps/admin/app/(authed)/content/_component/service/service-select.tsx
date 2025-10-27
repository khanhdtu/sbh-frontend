import { api } from "@admin/trpc/react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { Skeleton } from "@workspace/ui/components/skeleton";

type Props = {
  onChange: (value: number) => void;
  value?: number;
  disabled?: boolean;
  readOnly?: boolean;
};

export default function ServiceSelect({ onChange, value, disabled, readOnly }: Props) {
  const { data: extras, isLoading } = api.servicePost.getExtras.useQuery();

  return isLoading ? (
    <Skeleton className="h-12 w-full" />
  ) : (
    <Select
      onValueChange={(value) => {
        onChange(Number(value));
      }}
      value={value?.toString() ?? ""}
      disabled={disabled}
      readOnly={readOnly}
    >
      <SelectTrigger className="w-full">
        <SelectValue placeholder="Select a service" />
      </SelectTrigger>
      <SelectContent>
        {extras?.map((extra) => (
          <SelectItem
            key={extra.id}
            value={extra.id.toString()}
            disabled={extra?.extra_status === "deactivated" || !!extra.post}
          >
            {extra.extra_name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
