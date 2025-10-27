import { SearchInput } from "@workspace/ui/components/search-input";
import { cn } from "@workspace/ui/lib/utils";

import { useCustomWharfTableStore } from "../_store/wharves-provider";

type CustomWharfFilterProps = {
  className?: string;
} & React.ComponentProps<"div">;

export default function CustomWharfFilter({ className, ...props }: CustomWharfFilterProps) {
  const { filters, setFilters } = useCustomWharfTableStore((state) => state);

  return (
    <div className={cn("flex w-full items-center gap-2", className)} {...props}>
      <SearchInput
        className="w-2/3"
        placeholder="Search by Wharf Name"
        defaultValue={filters?.displayName}
        onChange={(e) => setFilters({ ...filters, displayName: e.target.value })}
      />
    </div>
  );
}
