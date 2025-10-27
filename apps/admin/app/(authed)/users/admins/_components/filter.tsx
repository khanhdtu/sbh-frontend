import RoleSelect from "@admin/app/(authed)/_components/role/role";
import { RoleType, UserStatus, UserStatusOptions } from "@workspace/schemas/role";
import { SearchInput } from "@workspace/ui/components/search-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { cn } from "@workspace/ui/lib/utils";
import { useMemo } from "react";

import { useAdminsTableStore } from "../_store/admins-provider";

type UserFilterProps = {
  className?: string;
} & React.ComponentProps<"div">;

export default function AdminFilter({ className, ...props }: UserFilterProps) {
  const { filters, setFilters } = useAdminsTableStore((state) => state);

  const memoizedStatuses = useMemo(
    () =>
      UserStatusOptions.map((status) => ({
        label: status.label,
        value: status.value,
      })),
    []
  );

  return (
    <div className={cn("flex w-full items-center gap-2", className)} {...props}>
      <SearchInput
        className="w-3/5"
        placeholder="Search here..."
        defaultValue={filters?.query}
        onChange={(e) => setFilters({ query: e.target.value })}
      />
      <RoleSelect
        className="w-1/5"
        onChange={(value) => setFilters({ role: value })}
        value={filters?.role}
        excludeType={RoleType.Client}
        clearable={!!filters?.role}
      />
      <Select
        onValueChange={(value) =>
          setFilters({
            ...filters,
            status: value as UserStatus,
          })
        }
        value={filters?.status ?? ""}
      >
        <SelectTrigger
          className="w-1/5"
          clearable={!!filters?.status}
          onClear={() => setFilters({ status: undefined })}
        >
          <SelectValue placeholder="Select a status" />
        </SelectTrigger>
        <SelectContent>
          {memoizedStatuses.map((status) => (
            <SelectItem key={status.value} value={status.value}>
              {status.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
