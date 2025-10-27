import { UserStatus, UserStatusOptions } from "@workspace/schemas/user";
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

import { useClientsTableStore } from "../_store/clients-provider";

type UserFilterProps = {
  className?: string;
} & React.ComponentProps<"div">;

export default function ClientFilter({ className, ...props }: UserFilterProps) {
  const { filters, setFilters } = useClientsTableStore((state) => state);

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
        className="w-2/3"
        placeholder="Search here..."
        defaultValue={filters?.query}
        onChange={(e) => setFilters({ query: e.target.value })}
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
          className="w-1/3"
          clearable={!!filters?.status}
          onClear={() => setFilters({ status: undefined })}
        >
          <SelectValue placeholder="All Status" />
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
