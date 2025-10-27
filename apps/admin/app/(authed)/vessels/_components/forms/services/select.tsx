import { useCommonCode } from "@admin/app/_hooks/common-code";
import { api } from "@admin/trpc/react";
import {
  CommonCodeOption,
  CommonCodeType,
  PriceType,
  PriceTypeOptions,
  StaffOption,
} from "@workspace/schemas/vessel/additional-fee";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";

type PriceTypeSelectProps = {
  value: PriceType;
  onChange: (value: PriceType) => void;
};

export const PriceTypeSelect = ({ value, onChange }: PriceTypeSelectProps) => {
  return (
    <Select
      onValueChange={(value) => {
        onChange(value as PriceType);
      }}
      value={value ?? ""}
    >
      <SelectTrigger className="w-full">
        <SelectValue placeholder="Select a price type" />
      </SelectTrigger>
      <SelectContent>
        {PriceTypeOptions.map((option: { label: string; value: PriceType }) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

type AdditionalFeeTypeSelectProps = {
  value?: CommonCodeOption;
  onChange: (value: CommonCodeOption) => void;
};
export const AdditionalFeeTypeSelect = ({ value, onChange }: AdditionalFeeTypeSelectProps) => {
  const { commonCodes: additionalFeeTypes, isLoadingCommonCodes: isLoadingAdditionalFeeTypes } =
    useCommonCode(CommonCodeType.ADDITIONAL_FEE);

  return (
    <Select
      onValueChange={(value) => {
        const option = additionalFeeTypes?.find((option) => option.id.toString() === value);
        if (option) {
          onChange({
            id: option.id,
            value: option.value,
          });
        }
      }}
      value={value?.id?.toString() ?? ""}
      disabled={isLoadingAdditionalFeeTypes}
    >
      <SelectTrigger className="w-full">
        <SelectValue placeholder="Select a type" />
      </SelectTrigger>
      <SelectContent>
        {additionalFeeTypes?.map((option) => (
          <SelectItem key={`type-${option.id}`} value={option.id.toString()}>
            {option.value}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

type StaffTypeSelectProps = {
  value?: StaffOption;
  onChange: (value: StaffOption) => void;
};
export const StaffTypeSelect = ({ value, onChange }: StaffTypeSelectProps) => {
  const { data, isLoading } = api.staff.listStaffOption.useQuery();

  return (
    <Select
      onValueChange={(value) => {
        const option = data?.data?.find((option) => option.id.toString() === value);
        if (option) {
          onChange({
            id: option.id,
            name: option.name,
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
        {data?.data?.map((option) => (
          <SelectItem key={`type-${option.id}`} value={option.id.toString()}>
            {option.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
