import { SearchInput } from "@workspace/ui/components/search-input";
import { cn } from "@workspace/ui/lib/utils";

import { useStaffTableStore } from "../_store/staff-provider";

type StaffFilterProps = {
  className?: string;
} & React.ComponentProps<"div">;

export default function StaffFilter({ className, ...props }: StaffFilterProps) {
  const { filters, setFilters } = useStaffTableStore((state) => state);

  return (
    <div className={cn("flex w-full items-center gap-2", className)} {...props}>
      <SearchInput
        className="w-2/3"
        placeholder="Search by Name"
        defaultValue={filters?.name}
        onChange={(e) => setFilters({ ...filters, name: e.target.value })}
      />
    </div>
  );
}
