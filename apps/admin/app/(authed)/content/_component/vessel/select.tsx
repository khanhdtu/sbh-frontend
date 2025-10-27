import { api } from "@admin/trpc/react";
import { VesselOption } from "@workspace/schemas/vessel/vessel";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";

type VesselSelectProps = {
  value?: VesselOption;
  onChange: (value: VesselOption) => void;
  vessel?: VesselOption;
};

export const VesselSelect = ({ value, onChange, vessel }: VesselSelectProps) => {
  const { data: vessels, isLoading: isLoadingVessels } = api.vessel.listWithPost.useQuery({
    pagination: { pageIndex: 0, pageSize: 1000 },
    filters: { status: "ACTIVATED" },
  });

  const list = vessels?.data.filter((v) => !v.vesselPosts);
  if (vessel) {
    list?.push({ ...vessel, vesselPosts: undefined });
  }

  return (
    <Select
      onValueChange={(value) => {
        const option = list?.find((option) => option.id.toString() === value);
        if (option) {
          onChange({
            id: option.id,
            vesselName: option.vesselName,
          });
        }
      }}
      value={value?.id?.toString() ?? ""}
      disabled={isLoadingVessels}
    >
      <SelectTrigger className="w-full">
        <SelectValue placeholder="Select a vessel" />
      </SelectTrigger>
      <SelectContent>
        {list?.map((option) => (
          <SelectItem key={`vessel-${option.id}`} value={option.id.toString()}>
            {option.vesselName}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
