import { WharfForm } from "@admin/server/api/schemas/vessel/wharf";
import { api } from "@admin/trpc/react";
import { RoleType } from "@workspace/schemas/role";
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

type Props = {
  onChange: (value: number) => void;
  value?: number;
  disabled?: boolean;
  className?: string;
  clearable?: boolean;
  readOnly?: boolean;
  onClear?: () => void;
  onManagerSelect?: (manager?: {
    id: number;
    name?: string;
    phone?: string;
    email?: string;
  }) => void;
};

export function ManagersSelect({
  onChange,
  value,
  disabled,
  readOnly,
  className,
  clearable,
  onClear,
  onManagerSelect,
}: Props) {
  const { data: roles, isLoading: isRolesLoading } = api.roles.getByType.useQuery({
    type: RoleType.VesselManager,
  });

  const { data, isLoading } = api.admin.listByRole.useQuery(
    {
      pagination: {
        pageIndex: 0,
        pageSize: 1000,
      },
      filters: {
        role: roles?.id,
        status: "activated" as const,
      },
    },
    {
      enabled: !!roles?.id,
    }
  );

  const managers = useMemo(() => {
    return data?.data;
  }, [data]);

  const handleClear = () => {
    onChange(undefined as unknown as number);
    onClear?.();
  };

  return isLoading || isRolesLoading ? (
    <Skeleton className="h-12 w-full" />
  ) : (
    <Select
      onValueChange={(value) => {
        const numericVal = Number(value);
        onChange(numericVal);

        // callback with selected manager
        if (onManagerSelect) {
          const selected = managers?.find((m) => m.id === numericVal);
          onManagerSelect(selected);
        }
      }}
      value={value?.toString() ?? ""}
      disabled={disabled}
      readOnly={readOnly}
    >
      <SelectTrigger
        className={cn("w-full", className)}
        clearable={clearable}
        onClear={handleClear}
      >
        <SelectValue placeholder="Select a role" />
      </SelectTrigger>
      <SelectContent>
        {managers?.map((manager) => (
          <SelectItem key={manager.id} value={manager.id.toString()}>
            {manager.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

type WharfsSelectProps = {
  onChange: (value: string) => void;
  value: string;
  disabled?: boolean;
  readOnly?: boolean;
  className?: string;
  clearable?: boolean;
  onClear?: () => void;
  onSelect?: (wharf: WharfForm) => void;
};

export function WharfsSelect({
  onChange,
  value,
  disabled,
  readOnly,
  className,
  clearable,
  onClear,
  onSelect,
}: WharfsSelectProps) {
  const { data, isLoading } = api.wharves.getAll.useQuery();

  const wharfs = useMemo(() => {
    return data?.data || [];
  }, [data]);

  const handleClear = () => {
    onChange("");
    onClear?.();
  };

  if (isLoading) return <Skeleton className="h-12 w-full" />;
  return (
    <Select
      onValueChange={(value) => {
        onChange(value);
        const found = wharfs.find((w) => String(w.id) === value);
        if (found) {
          onSelect?.({
            ...found,
            price: 0,
          });
        }
      }}
      value={String(value) ?? ""}
      disabled={disabled}
      readOnly={readOnly}
    >
      <SelectTrigger
        className={cn("w-full", className)}
        clearable={clearable}
        onClear={handleClear}
      >
        <SelectValue placeholder="Select a wharf" />
      </SelectTrigger>
      <SelectContent align="start" className="w-[--radix-select-trigger-width]">
        {(wharfs ?? []).map((wharf) => {
          const safeWharf = wharf as any;
          const displayName = safeWharf.display_name ?? safeWharf.displayName ?? "";
          return (
            <SelectItem
              key={wharf.id ?? safeWharf.display_name ?? safeWharf.displayName}
              value={String(wharf.id)}
              className="truncate max-w-full"
              title={displayName}
            >
              <span className="truncate block w-full">{displayName}</span>
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
}
