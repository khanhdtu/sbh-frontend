import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { cn } from "@workspace/ui/lib/utils";
import { ChevronLeftIcon, ChevronRightIcon, MoreHorizontalIcon } from "lucide-react";
import * as React from "react";

const DEFAULT_PAGE_SIZE_OPTIONS = [5, 10, 15, 20, 30, 40, 50];

function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      role="navigation"
      aria-label="pagination"
      data-slot="pagination"
      className={cn("mx-auto flex w-full justify-center", className)}
      {...props}
    />
  );
}

type PaginationSizeProps = {
  total: number;
  rowsPerPage: number;
  pageIndex: number;
} & React.ComponentProps<"div">;

function PaginationSize({
  className,
  total,
  rowsPerPage,
  pageIndex,
  ...props
}: PaginationSizeProps) {
  const start = rowsPerPage * pageIndex + 1;
  const end = Math.min(start + rowsPerPage - 1, total);
  return (
    <div
      data-slot="pagination-size"
      className={cn("flex flex-row items-center gap-1", className)}
      {...props}
    >
      <span className="font-roboto text-sm text-black">
        {total === 0 ? `0-0 of 0` : `${start}-${end} of ${total}`}
      </span>
    </div>
  );
}

function PaginationSizeSelect({
  className,
  rowsPerPage = 5,
  onRowsPerPageChange,
  ...props
}: React.ComponentProps<"div"> & {
  rowsPerPage: number;
  onRowsPerPageChange: (rowsPerPage: number) => void;
}) {
  return (
    <div className={cn("flex items-center space-x-2", className)} {...props}>
      <p className="font-roboto text-sm text-[rgba(17,17,17,0.5)]">Rows per page:</p>
      <Select
        onValueChange={(value) => {
          onRowsPerPageChange(Number(value));
        }}
        value={`${rowsPerPage}`}
      >
        <SelectTrigger className="font-roboto h-8 w-fit border-none bg-transparent p-0 text-sm text-black">
          <SelectValue placeholder={rowsPerPage} />
        </SelectTrigger>
        <SelectContent side="top">
          {DEFAULT_PAGE_SIZE_OPTIONS.map((pageSize) => (
            <SelectItem key={pageSize} value={`${pageSize}`}>
              {pageSize}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function PaginationContent({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn("flex flex-row items-center gap-1", className)}
      {...props}
    />
  );
}

function PaginationItem({ ...props }: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />;
}

type PaginationLinkProps = {
  isActive?: boolean;
  disabled?: boolean;
} & React.ComponentProps<"a">;

function PaginationLink({ className, isActive, disabled, ...props }: PaginationLinkProps) {
  return (
    <a
      aria-current={isActive ? "page" : undefined}
      data-slot="pagination-link"
      data-active={isActive}
      className={cn(
        "inline-flex size-[26px] items-center justify-center rounded-md bg-[rgba(17,17,17,0.05)] hover:bg-[rgba(17,17,17,0.1)]",
        disabled && "cursor-not-allowed opacity-50",
        className
      )}
      {...props}
    />
  );
}

function PaginationPrevious({
  className,
  disabled,
  ...props
}: React.ComponentProps<typeof PaginationLink>) {
  return (
    <PaginationLink
      aria-label="Go to previous page"
      disabled={disabled}
      {...props}
      className={cn(className)}
    >
      <ChevronLeftIcon height={16} width={16} />
    </PaginationLink>
  );
}

function PaginationNext({
  className,
  disabled,
  ...props
}: React.ComponentProps<typeof PaginationLink>) {
  return (
    <PaginationLink
      aria-label="Go to next page"
      {...props}
      className={cn(className)}
      disabled={disabled}
    >
      <ChevronRightIcon height={16} width={16} />
    </PaginationLink>
  );
}

function PaginationEllipsis({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      aria-hidden
      data-slot="pagination-ellipsis"
      className={cn("flex size-9 items-center justify-center", className)}
      {...props}
    >
      <MoreHorizontalIcon className="size-4" />
      <span className="sr-only">More pages</span>
    </span>
  );
}

export {
  Pagination,
  PaginationContent,
  PaginationLink,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
  PaginationSize,
  PaginationSizeSelect,
  PaginationEllipsis,
};
