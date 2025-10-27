import { api } from "@admin/trpc/react";
import * as Popover from "@radix-ui/react-popover";
import { EventOption } from "@workspace/schemas/event-holiday";
import { StaffOption } from "@workspace/schemas/staff";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { ChevronsUpDown, X } from "lucide-react";

import { SubMenuOption } from "../schemas-client";

type Props = {
  value?: SubMenuOption;
  selectedValues?: SubMenuOption[];
  onValueChange: (value: SubMenuOption) => void;
};

export function SubMenuSelect({ value, onValueChange, selectedValues }: Props) {
  const { data: cateringSubMenuData, isLoading } = api.cateringSubMenu.list.useQuery({
    pagination: {
      pageIndex: 0,
      pageSize: 1000,
    },
    filters: {
      menuName: "",
      menuStatus: "ACTIVATED",
    },
  });

  return isLoading ? (
    <Skeleton className="h-10 lg:w-84 w-68" />
  ) : (
    <Select
      onValueChange={(val: string) => {
        const subMenu = cateringSubMenuData?.data?.find((subMenu) => subMenu.id === Number(val));
        if (subMenu) {
          onValueChange({
            id: subMenu.id,
            menuName: subMenu.menuName,
          });
        }
      }}
      value={value?.id.toString() ?? ""}
    >
      <SelectTrigger>
        <SelectValue placeholder="Select a sub-menu" />
      </SelectTrigger>
      <SelectContent>
        {cateringSubMenuData?.data?.map((subMenu) => (
          <SelectItem
            key={subMenu.id}
            value={subMenu.id.toString()}
            disabled={selectedValues?.some((selected) => selected.id === subMenu.id)}
          >
            {subMenu.menuName}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

// staff
type StaffTypeSelectProps = {
  value?: StaffOption;
  onChange: (value: StaffOption) => void;
};
export const StaffTypeSelect = ({ value, onChange }: StaffTypeSelectProps) => {
  const { data, isLoading } = api.staff.listOnlyStaffOption.useQuery();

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

type Option = {
  label: string;
  value: number;
};

interface MultiSelectProps {
  options: Option[];
  value: EventOption[];
  onChange: (value: EventOption[]) => void;
  placeholder?: string;
}

export function MultiSelect({
  options,
  value,
  onChange,
  placeholder = "Select...",
}: MultiSelectProps) {
  const toggleValue = (opt: Option) => {
    const exists = value.some((v) => v.id === opt.value);
    if (exists) {
      onChange(value.filter((v) => v.id !== opt.value));
    } else {
      onChange([...value, { id: opt.value, name: opt.label }]);
    }
  };

  const removeValue = (id: number) => {
    onChange(value.filter((v) => v.id !== id));
  };

  // giữ nguyên cast "as any"
  const PopoverRoot = Popover.Root as any;
  const PopoverTrigger = Popover.Trigger as any;
  const PopoverContent = Popover.Content as any;

  return (
    <PopoverRoot>
      <PopoverTrigger asChild>
        <div className="relative w-full h-11 flex flex-wrap items-center gap-1 px-2 py-1 rounded-md border border-input-border-default bg-white cursor-pointer">
          {value.length > 0 ? (
            value.map((val) => (
              <span
                key={val.id}
                className="flex items-center gap-1 bg-white text-[#D32229] text-sm px-3 py-1 rounded border border-[#D32229]"
              >
                {val.name}
                <X
                  className="w-3 h-3 cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeValue(val.id);
                  }}
                />
              </span>
            ))
          ) : (
            <span className="text-gray-400 text-sm">{placeholder}</span>
          )}
          <ChevronsUpDown className="h-4 w-4 ml-auto opacity-50" />
        </div>
      </PopoverTrigger>

      <PopoverContent
        className="relative w-[var(--radix-popover-trigger-width)] rounded-md border bg-white shadow-md p-2 z-100"
        sideOffset={4}
      >
        <div className="max-h-60 overflow-y-auto">
          {options.map((opt) => {
            const isSelected = value.some((v) => v.id === opt.value);
            return (
              <label
                key={opt.value}
                className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm cursor-pointer hover:bg-gray-50 ${
                  isSelected ? "bg-red-50" : ""
                }`}
              >
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => toggleValue(opt)}
                  className="w-4 h-4 border-gray-300 accent-red-600"
                />
                <span>{opt.label}</span>
              </label>
            );
          })}
        </div>
      </PopoverContent>
    </PopoverRoot>
  );
}

// Read-only MultiSelect for detail display
type ReadOnlyMultiSelectProps = {
  options: Option[];
  value: EventOption[];
  placeholder?: string;
};

export function ReadOnlyMultiSelect({
  options,
  value,
  placeholder = "Select...",
}: ReadOnlyMultiSelectProps) {
  // Map selected values to display names
  const selected =
    value.length > 0
      ? value.map((val) => {
          // Try to find label from options, fallback to val.name
          const opt = options.find((o) => o.value === val.id);
          return opt ? opt.label : val.name;
        })
      : [];

  return (
    <div className="relative w-full h-11 flex flex-wrap items-center gap-1 px-2 py-1 rounded-md border border-input-border-default bg-white">
      {selected.length > 0 ? (
        selected.map((name, idx) => (
          <span
            key={idx}
            className="flex items-center gap-1 bg-white text-[#D32229] text-sm px-3 py-1 rounded border border-[#D32229]"
          >
            {name}
          </span>
        ))
      ) : (
        <span className="text-gray-400 text-sm">{placeholder}</span>
      )}
    </div>
  );
}
