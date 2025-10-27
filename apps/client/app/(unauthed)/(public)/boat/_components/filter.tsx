import { VesselStatusMap } from "@workspace/schemas/vessel";
import { SearchInput } from "@workspace/ui/components/search-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { cn } from "@workspace/ui/lib/utils";

import { useVesselsTableStore } from "../_store/vessels-provider";

type VesselFilterProps = {
  className?: string;
} & React.ComponentProps<"div">;

export default function VesselFilter({ className, ...props }: VesselFilterProps) {
  const { filters, setFilters } = useVesselsTableStore((state) => state);

  return (
    <div className={cn("flex w-full items-center gap-2", className)} {...props}>
      <SearchInput
        className="w-2/3"
        placeholder="Search here..."
        defaultValue={filters?.search}
        onChange={(e) => setFilters({ ...filters, search: e.target.value })}
      />
      <Select
        onValueChange={(value) => setFilters({ ...filters, vesselStatus: value })}
        value={filters?.vesselStatus}
      >
        <SelectTrigger className="w-1/3">
          <SelectValue placeholder="Select status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem
            value="All"
            className="px-4 py-2 text-sm text-[var(--dark-grey)] hover:bg-[var(--input-border-default)]"
          >
            All
          </SelectItem>
          {Object.entries(VesselStatusMap).map(([key, value]) => (
            <SelectItem
              key={key}
              value={key}
              className="px-4 py-2 text-sm text-[var(--dark-grey)] hover:bg-[var(--input-border-default)]"
            >
              {value as string}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
