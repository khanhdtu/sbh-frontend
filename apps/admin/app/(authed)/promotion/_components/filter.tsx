import { SearchInput } from "@workspace/ui/components/search-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { cn } from "@workspace/ui/lib/utils";

import { usePromotionsTableStore } from "../_store/promotions-provider";

type UserFilterProps = {
  className?: string;
} & React.ComponentProps<"div">;

export default function PromotionFilter({ className, ...props }: UserFilterProps) {
  const { filters, setFilters } = usePromotionsTableStore((state) => state);

  return (
    <div className={cn("flex w-full items-center gap-2", className)} {...props}>
      <SearchInput
        className="w-2/3"
        placeholder="Search here..."
        value={filters.promotion_name ?? ""}
        onChange={(e) => setFilters({ ...filters, promotion_name: e.target.value })}
      />
      <Select
        onValueChange={(value) =>
          setFilters({
            ...filters,
            promotion_status: value as
              | "activated"
              | "deactivated"
              | "pending"
              | "expired"
              | undefined,
          })
        }
        value={filters.promotion_status ?? ""}
      >
        <SelectTrigger
          className="w-1/3"
          clearable={!!filters?.promotion_status}
          onClear={() =>
            setFilters({
              ...filters,
              promotion_status: undefined,
            })
          }
        >
          <SelectValue placeholder="Select a status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="activated">Activated</SelectItem>
          <SelectItem value="pending">Pending</SelectItem>
          <SelectItem value="deactivated">Deactivated</SelectItem>
          <SelectItem value="expired">Expired</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
