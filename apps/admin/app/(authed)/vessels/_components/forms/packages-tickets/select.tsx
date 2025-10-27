import { api } from "@admin/trpc/react";
import { EventOption } from "@workspace/schemas/event-holiday";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { cn } from "@workspace/ui/lib/utils";
import { useMemo } from "react";

import { useVesselForm } from "../../../_hooks/vessel-form";

type HourSelectProps = {
  value?: number | null;
  onChange: (value: number) => void;
  className?: string;
};

const generateHourOptions = () => {
  const options: { label: string; value: number }[] = [];

  for (let hour = 1; hour <= 24; hour++) {
    for (let half = 0; half <= 1; half++) {
      const value = hour + half * 0.5;

      // Display hour for 12-hour format
      const rawHour = hour === 24 ? 0 : hour; // 24h == 0h (midnight)
      const displayHour = rawHour % 12 === 0 ? 12 : rawHour % 12;
      const minute = half === 0 ? "00" : "30";
      const period = rawHour < 12 ? "AM" : "PM";
      const label = `${String(displayHour).padStart(2, "0")}:${minute} ${period}`;

      options.push({ label, value });
    }
  }

  return options;
};

export const HourSelect = ({ value, onChange, className }: HourSelectProps) => {
  const options = generateHourOptions();

  return (
    <Select
      value={value?.toString() ?? ""}
      onValueChange={(val) => {
        const parsed = parseFloat(val);
        if (!isNaN(parsed)) onChange(parsed);
      }}
    >
      <SelectTrigger className={cn("w-full", className)}>
        <SelectValue placeholder="Select time" />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value.toString()}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

type WharfItem = {
  id?: string;
  documentId?: string;
  lat?: string;
  lon?: string;
  display_name: string;
  displayName?: string;
};

type WharfsSelectProps = {
  onChange: (value: WharfItem | undefined) => void;
  value?: WharfItem;
  disabled?: boolean;
  readOnly?: boolean;
  className?: string;
  clearable?: boolean;
  onClear?: () => void;
};

export function WharfsSelect({
  onChange,
  value,
  disabled,
  readOnly,
  className,
  clearable,
  onClear,
}: WharfsSelectProps) {
  const { vessel } = useVesselForm();
  const vesselWharf = vessel?.wharf || [];

  const { data, isLoading } = api.wharves.getAll.useQuery();
  const wharfsApi = useMemo(() => data?.data ?? [], [data]);

  const wharfs = useMemo(() => {
    if (!vesselWharf.length || !wharfsApi.length) return [];
    return wharfsApi.filter((w) => vesselWharf.some((vw) => vw.id == w.id));
  }, [wharfsApi, vesselWharf]);

  const selectedWharfId = value?.id ?? "";

  const selectedWharf = useMemo(() => {
    return wharfs.find((w) => w.id == selectedWharfId);
  }, [selectedWharfId, wharfs]);

  const handleClear = () => {
    onChange(undefined);
    onClear?.();
  };

  return isLoading ? (
    <Skeleton className="h-12 w-full" />
  ) : (
    <Select
      onValueChange={(id) => {
        const selected = wharfs.find((w) => w.id == id);
        if (!selected) return;
        onChange({
          id: String(selected.id),
          display_name: selected.display_name || selected.displayName || "",
          lat: String(selected.lat) ?? "",
          lon: String(selected.lon) ?? "",
          documentId: String(selected.documentId),
        });
      }}
      value={selectedWharfId}
      disabled={disabled}
      readOnly={readOnly}
    >
      <SelectTrigger
        className={cn("w-full", className)}
        clearable={clearable}
        onClear={handleClear}
      >
        <SelectValue>
          {selectedWharf?.display_name ?? selectedWharf?.displayName ?? "Select a wharf"}
        </SelectValue>
      </SelectTrigger>

      <SelectContent className="max-h-60 overflow-y-auto z-50" position="popper">
        {wharfs.map((wharf) => (
          <SelectItem key={wharf.id ?? ""} value={wharf.id ?? ""}>
            {wharf.display_name ?? wharf.displayName ?? ""}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

type EventSelectProps = {
  value?: EventOption;
  onChange: (value: EventOption) => void;
  disabled?: boolean;
  readOnly?: boolean;
  className?: string;
  clearable?: boolean;
  onClear?: () => void;
  isEvent?: boolean;
};

export function EventSelect({
  value,
  onChange,
  disabled,
  readOnly,
  className,
  clearable,
  onClear,
  isEvent,
}: EventSelectProps) {
  const codeType = isEvent ? ["OCCASION", "EVENT"] : ["HOLIDAY"];
  const { data: res, isLoading } = api.eventHoliday.get_all.useQuery({
    type: codeType,
  });

  const commonCodes = res?.data ?? [];

  const handleClear = () => {
    onChange({ id: 0, name: "" });
    onClear?.();
  };

  return isLoading ? (
    <Skeleton className="h-12 w-full" />
  ) : (
    <Select
      onValueChange={(val) => {
        const selected = commonCodes?.find((e) => e.id.toString() === val);
        if (selected) {
          onChange({ id: selected.id, name: selected.name || "" });
        }
      }}
      value={value?.id?.toString() ?? ""}
      disabled={disabled}
      readOnly={readOnly}
    >
      <SelectTrigger
        className={cn("w-full", className)}
        clearable={clearable}
        onClear={handleClear}
      >
        <SelectValue placeholder="Select an event" />
      </SelectTrigger>
      <SelectContent>
        {commonCodes?.map((event) => (
          <SelectItem key={event.id} value={event.id.toString()}>
            {event.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
