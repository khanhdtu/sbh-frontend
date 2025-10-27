import { useCommonCode } from "@admin/app/_hooks/common-code";
import { api } from "@admin/trpc/react";
import { EventOption } from "@workspace/schemas/event-holiday";
import { ExtraOption, StaffOption } from "@workspace/schemas/extra";
import { CommonCodeOption, CommonCodeType } from "@workspace/schemas/vessel/additional-fee";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";

// import { useVesselForm } from "../../../_hooks/vessel-form";

type EventTypeSelectProps = {
  value?: EventOption;
  onChange: (value: EventOption) => void;
};
export const EventHolidaySelect = ({ value, onChange }: EventTypeSelectProps) => {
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
type StaffTypeSelectProps = {
  value?: StaffOption;
  onChange: (value: StaffOption) => void;
};
export const StaffTypeSelect = ({ value, onChange }: StaffTypeSelectProps) => {
  const { data, isLoading } = api.staff.listStaffOption.useQuery();

  return (
    <Select
      onValueChange={(value) => {
        const option = data?.data.find((option) => option.id.toString() === value);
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
        {data?.data.map((option) => (
          <SelectItem key={`type-${option.id}`} value={option.id.toString()}>
            {option.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

type FabServiceSelectProps = {
  value?: CommonCodeOption;
  onChange: (value: CommonCodeOption) => void;
};
export const FabServiceSelect = ({ value, onChange }: FabServiceSelectProps) => {
  const { commonCodes: fabServices, isLoadingCommonCodes: isLoadingFabServices } = useCommonCode(
    CommonCodeType.FAB_SERVICE
  );

  return (
    <Select
      onValueChange={(value) => {
        const option = fabServices?.find((option) => option.id.toString() === value);
        if (option) {
          onChange({
            id: option.id,
            value: option.value,
          });
        }
      }}
      value={value?.id?.toString() ?? ""}
      disabled={isLoadingFabServices}
    >
      <SelectTrigger className="w-full">
        <SelectValue placeholder="Select a type" />
      </SelectTrigger>
      <SelectContent>
        {fabServices?.map((option) => (
          <SelectItem key={`type-${option.id}`} value={option.id.toString()}>
            {option.value}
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

type ExtraServiceSelectProps = {
  value?: ExtraOption;
  onChange: (value: ExtraOption) => void;
};

export const ExtraServiceSelect = ({ value, onChange }: ExtraServiceSelectProps) => {
  const { data: extras, isLoading: isLoadingExtras } = api.extra.list.useQuery({
    pagination: { pageIndex: 0, pageSize: 1000 },
    filters: { status: "activated" },
  });

  return (
    <Select
      onValueChange={(value) => {
        const option = extras?.data?.find((option) => option.id.toString() === value);
        if (option) {
          onChange({
            id: option.id,
            extra_name: option.extra_name,
          });
        }
      }}
      value={value?.id?.toString() ?? ""}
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
