"use client";

import { type Row, type Table as TableType, flexRender } from "@tanstack/react-table";
import {
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
  PaginationSize,
  PaginationSizeSelect,
} from "@workspace/ui/components/pagination";
import { Pagination } from "@workspace/ui/components/pagination";
import { Skeleton } from "@workspace/ui/components/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { cn } from "@workspace/ui/lib/utils";
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import { ForwardedRef, Fragment, HTMLAttributes, forwardRef } from "react";

interface Prop<TData> extends HTMLAttributes<HTMLDivElement> {
  table: TableType<TData>;
  isLoading?: boolean;
  stickyHeader?: boolean;
  renderSubComponent?: (props: { row: Row<TData> }) => React.ReactElement;
  isDisabledRow?: (row: Row<TData>) => boolean;
}

function SkeletonRow<TData>({ table }: { table: TableType<TData> }) {
  return (
    <TableRow ignoreHover>
      {table.getAllColumns().map((column) => (
        <TableCell key={column.id} className="h-15">
          <Skeleton className="h-full w-full" />
        </TableCell>
      ))}
    </TableRow>
  );
}

function DataTableInner<TData>(
  {
    table,
    renderSubComponent,
    isDisabledRow,
    stickyHeader = false,
    isLoading = false,
    className,
    ...props
  }: Prop<TData>,
  ref: ForwardedRef<HTMLDivElement>
) {
  const pageSize = table.getState().pagination.pageSize;
  const pageIndex = table.getState().pagination.pageIndex;
  const rowCount = table.getRowCount();
  const canPreviousPage = table.getCanPreviousPage();
  const canNextPage = table.getCanNextPage();
  return (
    <div
      ref={ref}
      className={cn("flex flex-col gap-4 overflow-auto sm:gap-7", className)}
      {...props}
    >
      <Table className="flex-1 bg-white">
        <TableHeader className={cn("bg-off-white uppercase", stickyHeader && "sticky top-0 z-10")}>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id} ignoreHover>
              {headerGroup.headers.map((header) => {
                const currentSort = header.column.getIsSorted();
                return (
                  <TableHead key={header.id} className="group px-4 py-6">
                    <div className="flex items-center gap-1">
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                      {header.column.getCanSort() ? (
                        <span
                          className={cn(
                            "flex h-fit w-fit cursor-pointer items-center justify-center",
                            !header.column.getIsSorted() && "opacity-0 group-hover:opacity-100"
                          )}
                          onClick={() => {
                            if (currentSort === "asc") {
                              header.column.toggleSorting();
                            } else if (currentSort === "desc") {
                              header.column.toggleSorting(false);
                            } else {
                              header.column.toggleSorting(true);
                            }
                          }}
                        >
                          {currentSort ? (
                            currentSort === "asc" ? (
                              <ChevronUpIcon className="h-4 w-4 text-black" />
                            ) : (
                              <ChevronDownIcon className="h-4 w-4 text-black" />
                            )
                          ) : (
                            <ChevronDownIcon className="h-4 w-4 text-black opacity-50" />
                          )}
                        </span>
                      ) : null}
                    </div>
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: pageSize }).map((_, index) => (
              <SkeletonRow key={index} table={table} />
            ))
          ) : table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <Fragment key={row.id}>
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className={
                    isDisabledRow?.(row)
                      ? "bg-table-row-background-deactivated text-table-text-deactivated"
                      : undefined
                  }
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
                {row.getIsExpanded() && renderSubComponent ? (
                  <TableCell colSpan={row.getVisibleCells().length}>
                    {renderSubComponent({ row })}
                  </TableCell>
                ) : null}
              </Fragment>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={table.getAllColumns().length} className="h-24 text-center">
                No results.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <Pagination className="flex-col items-center justify-end gap-2 sm:flex-row sm:gap-10">
        <PaginationSizeSelect
          rowsPerPage={pageSize}
          onRowsPerPageChange={(rowsPerPage) => {
            table.setPageSize(rowsPerPage);
          }}
        />
        <PaginationContent className="gap-4">
          <PaginationItem>
            <PaginationPrevious
              disabled={!canPreviousPage}
              onClick={() => {
                if (canPreviousPage) {
                  table.previousPage();
                }
              }}
              href="#"
            />
          </PaginationItem>

          {!isLoading && (
            <PaginationItem>
              <PaginationSize total={rowCount} rowsPerPage={pageSize} pageIndex={pageIndex} />
            </PaginationItem>
          )}

          <PaginationItem>
            <PaginationNext
              disabled={!canNextPage}
              onClick={() => {
                if (canNextPage) {
                  table.nextPage();
                }
              }}
              href="#"
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}

export const DataTable = forwardRef(DataTableInner);
