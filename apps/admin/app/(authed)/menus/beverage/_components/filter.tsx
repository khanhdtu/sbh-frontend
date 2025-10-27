import { SearchInput } from "@workspace/ui/components/search-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { cn } from "@workspace/ui/lib/utils";

import { useBeverageTableStore } from "../_store/beverage-provider";

type UserFilterProps = {
  className?: string;
} & React.ComponentProps<"div">;

export default function MenuBeverageFilter({ className, ...props }: UserFilterProps) {
  const { filters, setFilters } = useBeverageTableStore((state) => state);

  return (
    <div className={cn("flex w-full items-center gap-2", className)} {...props}>
      <SearchInput
        className="w-2/3"
        placeholder="Search here..."
        defaultValue={filters.menuName ?? ""}
        onChange={(e) => setFilters({ menuName: e.target.value })}
      />
      <Select
        onValueChange={(value) =>
          setFilters({
            ...filters,
            menuStatus: value as "ACTIVATED" | "DEACTIVATED",
          })
        }
        value={filters.menuStatus ?? ""}
      >
        <SelectTrigger
          className="w-1/3"
          clearable={!!filters?.menuStatus}
          onClear={() =>
            setFilters({
              ...filters,
              menuStatus: undefined,
            })
          }
        >
          <SelectValue placeholder="Select a status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ACTIVATED">Activated</SelectItem>
          <SelectItem value="DEACTIVATED">Deactivated</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
