import { BookingStatusMap } from "@workspace/schemas/booking";
import { Checkbox } from "@workspace/ui/components/checkbox";
import { Label } from "@workspace/ui/components/label";
import { SearchInput } from "@workspace/ui/components/search-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { cn } from "@workspace/ui/lib/utils";

import { useBookingsTableStore } from "../_store/bookings-provider";

type BookingFilterProps = {
  className?: string;
} & React.ComponentProps<"div">;

export default function BookingFilter({ className, ...props }: BookingFilterProps) {
  const { filters, setFilters } = useBookingsTableStore((state) => state);

  return (
    <div className={cn("flex w-full items-center gap-4", className)} {...props}>
      <SearchInput
        className="w-1/3"
        placeholder="Search here..."
        defaultValue={filters?.search}
        onChange={(e) => setFilters({ ...filters, search: e.target.value })}
      />
      <Select
        onValueChange={(value) => setFilters({ ...filters, status: value })}
        value={filters?.status}
      >
        <SelectTrigger className="w-1/4">
          <SelectValue placeholder="All Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem
            value="All"
            className="px-4 py-2 text-sm text-[var(--dark-grey)] hover:bg-[var(--input-border-default)]"
          >
            All Status
          </SelectItem>
          {Object.entries(BookingStatusMap).map(([key, value]) => (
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
      <div className="flex items-center space-x-2">
        <Checkbox
          id="action-needed"
          checked={(filters as any)?.actionNeeded || false}
          onCheckedChange={(checked) => setFilters({ ...filters, actionNeeded: !!checked } as any)}
        />
        <Label htmlFor="action-needed" className="text-sm font-medium">
          Action Needed
        </Label>
      </div>
    </div>
  );
}
