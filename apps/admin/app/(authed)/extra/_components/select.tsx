import { useCommonCode } from "@admin/app/_hooks/common-code";
import { api } from "@admin/trpc/react";
import { CommonCodeOption, CommonCodeType, EventOption } from "@workspace/schemas/event";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";

type EventSelectProps = {
  value?: EventOption;
  onChange: (value: EventOption) => void;
};
export const EventSelect = ({ value, onChange }: EventSelectProps) => {
  const { data: res, isLoading } = api.eventHoliday.get_all.useQuery();

  const list = res?.data ?? [];

  return (
    <Select
      onValueChange={(value) => {
        const option = list?.find((option) => option.id.toString() === value);
        if (option) {
          onChange({
            id: option.id,
            name: option.name ?? "",
          });
        }
      }}
      value={value?.id?.toString() ?? ""}
      disabled={isLoading}
    >
      <SelectTrigger className="w-full">
        <SelectValue placeholder="Select a type" />
      </SelectTrigger>
      <SelectContent>
        {list?.map((option) => (
          <SelectItem key={`type-${option.id}`} value={option.id.toString()}>
            {option.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

  type SurchargeModelSelectProps = {
    value?: CommonCodeOption;
    onChange: (value: CommonCodeOption) => void;
  };
  export const SurchargeModelSelect = ({ value, onChange }: SurchargeModelSelectProps) => {
    const { commonCodes: surchargeModels, isLoadingCommonCodes: isLoadingSurchargeModels } =
      useCommonCode(CommonCodeType.SURCHARGE_MODEL);
  
    return (
      <Select
        onValueChange={(value) => {
          const option = surchargeModels?.find((option) => option.id.toString() === value);
          if (option) {
            onChange({
              id: option.id,
              value: option.value,
            });
          }
        }}
        value={value?.id?.toString() ?? ""}
        disabled={isLoadingSurchargeModels}
      >
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Select a type" />
        </SelectTrigger>
        <SelectContent>
          {surchargeModels?.map((option) => (
            <SelectItem key={`type-${option.id}`} value={option.id.toString()}>
              {option.value}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  };
  