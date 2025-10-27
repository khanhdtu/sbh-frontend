import { useCommonCode } from "@admin/app/_hooks/common-code";
import { CommonCodeType } from "@workspace/schemas/common-code";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";

type EventTypeSelectProps = {
  value: string;
  onChange: (value: string) => void;
};
export const EventTypeSelect = ({ value, onChange }: EventTypeSelectProps) => {
  const { commonCodes: eventTypes, isLoadingCommonCodes: isLoadingEventTypes } = useCommonCode(
    CommonCodeType.EVENT_TYPE
  );
  return (
    <Select
      onValueChange={(value) => {
        onChange(value);
      }}
      value={value?.toString() ?? ""}
      disabled={isLoadingEventTypes}
    >
      <SelectTrigger className="w-full">
        <SelectValue placeholder="Select a type" />
      </SelectTrigger>
      <SelectContent>
        {eventTypes?.map((option) => (
          <SelectItem key={`type-${option.key}`} value={option.key}>
            {option.value}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export const HolidayTypeSelect = ({ value, onChange }: EventTypeSelectProps) => {
  const { commonCodes: holidayTypes, isLoadingCommonCodes: isLoadingHolidayTypes } = useCommonCode(
    CommonCodeType.HOLIDAY_TYPE
  );
  return (
    <Select
      onValueChange={(value) => {
        onChange(value);
      }}
      value={value?.toString() ?? ""}
      disabled={isLoadingHolidayTypes}
    >
      <SelectTrigger className="w-full">
        <SelectValue placeholder="Select a type" />
      </SelectTrigger>
      <SelectContent>
        {holidayTypes?.map((option) => (
          <SelectItem key={`type-${option.key}`} value={option.key}>
            {option.value}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
