import { SearchInput } from "@workspace/ui/components/search-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { cn } from "@workspace/ui/lib/utils";

import { useEventsTableStore } from "../_store/events-provider";

type EventFilterProps = {
  className?: string;
} & React.ComponentProps<"div">;

export default function EventFilter({ className, ...props }: EventFilterProps) {
  const { filters, setFilters } = useEventsTableStore((state) => state);

  return (
    <div className={cn("flex w-full items-center gap-2", className)} {...props}>
      <SearchInput
        className="w-2/3"
        placeholder="Search by Name, Date yyyy-mm-dd"
        defaultValue={filters?.eventName}
        onChange={(e) => setFilters({ ...filters, eventName: e.target.value })}
      />
      <Select
        onValueChange={(value) => setFilters({ ...filters, year: value })}
        value={filters?.year}
      >
        <SelectTrigger className="w-1/3">
          <SelectValue placeholder="Select year" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem
            value="All"
            className="px-4 py-2 text-sm text-[var(--dark-grey)] hover:bg-[var(--input-border-default)]"
          >
            All
          </SelectItem>
          {Array.from({ length: 2100 - new Date().getFullYear() + 1 }, (_, i) => (
            <SelectItem
              key={new Date().getFullYear() + i}
              value={(new Date().getFullYear() + i).toString()}
              className="px-4 py-2 text-sm text-[var(--dark-grey)] hover:bg-[var(--input-border-default)]"
            >
              {new Date().getFullYear() + i}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
