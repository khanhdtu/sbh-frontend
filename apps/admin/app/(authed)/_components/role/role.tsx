import { api } from "@admin/trpc/react";
import { RoleType } from "@workspace/schemas/role";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { cn } from "@workspace/ui/lib/utils";
import { useMemo } from "react";

type Props = {
  onChange: (value: number) => void;
  value?: number;
  disabled?: boolean;
  excludeType?: RoleType;
  className?: string;
  clearable?: boolean;
  onClear?: () => void;
};

function RoleSelect({
  onChange,
  value,
  disabled,
  excludeType,
  className,
  clearable,
  onClear,
}: Props) {
  const { data, isLoading } = api.roles.list.useQuery();

  const filteredRoles = useMemo(() => {
    if (excludeType) {
      return data?.roles.filter((role) => role.type !== excludeType);
    }
    return data?.roles;
  }, [data, excludeType]);

  const handleClear = () => {
    onChange(undefined as unknown as number);
    onClear?.();
  };

  return (
    <Select
      onValueChange={(value) => {
        onChange(Number(value));
      }}
      value={value?.toString() ?? ""}
      disabled={isLoading || disabled}
    >
      <SelectTrigger
        className={cn("w-full", className)}
        clearable={clearable}
        onClear={handleClear}
      >
        <SelectValue placeholder="Select a role" />
      </SelectTrigger>
      <SelectContent>
        {filteredRoles?.map((role) => (
          <SelectItem key={role.id} value={role.id.toString()}>
            {role.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export default RoleSelect;
