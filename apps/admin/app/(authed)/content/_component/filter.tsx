import { ContentState } from "@workspace/schemas/content";
import { SearchInput } from "@workspace/ui/components/search-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { cn } from "@workspace/ui/lib/utils";

import { useContentTableStore } from "../_store/content-provider";

type ContentFilterProps = {
  className?: string;
} & React.ComponentProps<"div">;

export default function ContentFilter({ className, ...props }: ContentFilterProps) {
  const { filters, setFilters } = useContentTableStore((state) => state);

  return (
    <div className={cn("flex w-full items-center gap-2", className)} {...props}>
      <SearchInput
        className="w-2/3"
        placeholder="Search by Name, Last modified by"
        defaultValue={filters?.title}
        onChange={(e) => setFilters({ ...filters, title: e.target.value })}
      />
      <Select
        onValueChange={(value) => setFilters({ ...filters, state: value as ContentState })}
        value={filters?.state ?? ""}
      >
        <SelectTrigger
          className="w-1/3"
          clearable={!!filters?.state}
          onClear={() => setFilters({ ...filters, state: undefined })}
        >
          <SelectValue placeholder="Select content status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="draft">Draft</SelectItem>
          <SelectItem value="pending">Pending</SelectItem>
          <SelectItem value="published">Published</SelectItem>
          <SelectItem value="modified">Modified</SelectItem>
          <SelectItem value="hidden">Hidden</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
