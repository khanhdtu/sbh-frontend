import { api } from "@admin/trpc/react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";

type AdditionalServiceTypeSelectProps = {
  value?: { id: number; extra_name: string };
  onChange: (value: { id: number; extra_name: string }) => void;
};

export const AdditionalServiceTypeSelect = ({
  value,
  onChange,
}: AdditionalServiceTypeSelectProps) => {
  const { data: extras, isLoading: isLoadingExtras } = api.extra.list.useQuery({
    pagination: { pageIndex: 0, pageSize: 1000 },
    filters: { status: "activated" },
  });

  return (
    <Select
      onValueChange={(value) => {
        const extra = extras?.data?.find((extra) => extra.id === Number(value));
        if (extra) {
          onChange({ id: extra.id, extra_name: extra.extra_name });
        }
      }}
      value={value?.id.toString() ?? undefined}
      disabled={isLoadingExtras}
    >
      <SelectTrigger className="w-full">
        <SelectValue placeholder="Select a type" />
      </SelectTrigger>
      <SelectContent>
        {extras?.data?.map((option) => (
          <SelectItem key={`type-${option.id}`} value={option.id.toString()}>
            {option.extra_name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
