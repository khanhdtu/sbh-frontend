"use client";

import { Card, CardContent } from "@workspace/ui/components/card";
import {
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
  PaginationSize,
  PaginationSizeSelect,
} from "@workspace/ui/components/pagination";
import { Pagination } from "@workspace/ui/components/pagination";
import { cn } from "@workspace/ui/lib/utils";
import type React from "react";
import { useMemo, useState } from "react";

interface ListItem {
  id: string;
  [key: string]: any;
}

interface ListProps<T extends ListItem> {
  data: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  className?: string;
  itemClassName?: string;
  initialPageSize?: number;
  pageSizeOptions?: number[];
  isLoading?: boolean;
  emptyMessage?: string;
  // External pagination state
  pageIndex?: number;
  pageSize?: number;
  totalItems?: number;
  totalPages?: number;
  onPageChange?: (pageIndex: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
}

export function List<T extends ListItem>({
  data,
  renderItem,
  className,
  itemClassName,
  initialPageSize = 10,
  isLoading = false,
  emptyMessage = "No items found.",
  pageIndex: externalPageIndex,
  pageSize: externalPageSize,
  totalItems,
  totalPages: externalTotalPages,
  onPageChange,
  onPageSizeChange,
}: ListProps<T>) {
  const [internalPageIndex, setInternalPageIndex] = useState(0);
  const [internalPageSize, setInternalPageSize] = useState(initialPageSize);

  // Use external pagination state if provided, otherwise use internal state
  const pageIndex = externalPageIndex !== undefined ? externalPageIndex : internalPageIndex;
  const pageSize = externalPageSize !== undefined ? externalPageSize : internalPageSize;

  const paginatedData = useMemo(() => {
    // If using external pagination, don't slice the data (it's already paginated by the server)
    if (externalPageIndex !== undefined || externalPageSize !== undefined) {
      return data;
    }
    // Otherwise, do client-side pagination
    const startIndex = pageIndex * pageSize;
    const endIndex = startIndex + pageSize;
    return data.slice(startIndex, endIndex);
  }, [data, pageIndex, pageSize, externalPageIndex, externalPageSize]);

  // Use external total pages if provided, otherwise calculate from data length
  const totalPages =
    externalTotalPages !== undefined ? externalTotalPages : Math.ceil(data.length / pageSize);
  const canPreviousPage = pageIndex > 0;
  const canNextPage = pageIndex < totalPages - 1;

  const handlePreviousPage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (canPreviousPage) {
      const newPageIndex = pageIndex - 1;
      console.log("Calling onPageChange with:", newPageIndex);
      if (onPageChange) {
        onPageChange(newPageIndex);
      } else {
        setInternalPageIndex(newPageIndex);
      }
    }
  };

  const handleNextPage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (canNextPage) {
      const newPageIndex = pageIndex + 1;
      if (onPageChange) {
        onPageChange(newPageIndex);
      } else {
        setInternalPageIndex(newPageIndex);
      }
    }
  };

  const handlePageSizeChange = (newPageSize: number) => {
    console.log(
      "handlePageSizeChange called with:",
      newPageSize,
      "hasOnPageSizeChange:",
      !!onPageSizeChange
    );
    if (onPageSizeChange) {
      onPageSizeChange(newPageSize);
    } else {
      setInternalPageSize(newPageSize);
      setInternalPageIndex(0); // Reset to first page when changing page size
    }
  };

  const LoadingSkeleton = () => (
    <div className="space-y-4">
      {Array.from({ length: pageSize }).map((_, index) => (
        <Card key={index} className={cn("animate-pulse", itemClassName)}>
          <CardContent className="p-6">
            <div className="space-y-3">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              <div className="h-4 bg-gray-200 rounded w-5/6"></div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  return (
    <div className={cn("flex flex-col gap-6", className)}>
      {/* List Container */}
      <div className="space-y-4">
        {isLoading ? (
          <LoadingSkeleton />
        ) : paginatedData.length > 0 ? (
          paginatedData.map((item, index) => (
            <Card
              key={item.id}
              className={cn(
                "border border-gray-200 bg-white rounded-xl hover:shadow-sm transition-shadow duration-200",
                itemClassName
              )}
            >
              <CardContent className="py-7 px-6">
                {renderItem(item, pageIndex * pageSize + index)}
              </CardContent>
            </Card>
          ))
        ) : (
          <Card className="border border-gray-200 bg-white rounded-xl">
            <CardContent className="p-12 text-center">
              <p className="text-gray-500 text-sm">{emptyMessage}</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Pagination Controls */}
      {data.length > 0 && (
        <Pagination className="flex-col items-center justify-end gap-2 sm:flex-row sm:gap-10">
          <PaginationSizeSelect rowsPerPage={pageSize} onRowsPerPageChange={handlePageSizeChange} />
          <PaginationContent className="gap-4">
            <PaginationItem>
              <PaginationPrevious disabled={!canPreviousPage} onClick={handlePreviousPage} />
            </PaginationItem>

            {!isLoading && (
              <PaginationItem>
                <PaginationSize
                  total={totalItems ?? data.length}
                  rowsPerPage={pageSize}
                  pageIndex={pageIndex}
                />
              </PaginationItem>
            )}

            <PaginationItem>
              <PaginationNext disabled={!canNextPage} onClick={handleNextPage} />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
}
