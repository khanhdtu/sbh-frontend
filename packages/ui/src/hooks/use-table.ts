"use client";

import {
  ColumnDef,
  ColumnFiltersState,
  InitialTableState,
  PaginationState,
  Row,
  RowSelectionState,
  SortingState,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable,
} from "@tanstack/react-table";

interface Props<TData> {
  /**
   * @param data must be stable
   * @example
   * ```typescript
   * const { userList } = useUsers();
   * const data = useMemo(() => userList ?? [], [userList]);
   *
   * const { table } = useTable({ data, columns, .. });
   * ```
   *
   * @link https://github.com/TanStack/table/issues/4566
   * */
  data: TData[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  columns: ColumnDef<TData, any>[];
  total?: number;
  initialState?: InitialTableState;
  pagination?: {
    pagination: PaginationState;
    setPagination: (pagination: PaginationState) => void;
  };
  sorting?: {
    sorting: SortingState;
    setSorting: (sorting: SortingState) => void;
  };
  // columnFilters: {
  //   columnFilters: ColumnFiltersState;
  //   setColumnFilters: OnChangeFn<ColumnFiltersState>;
  // };
  // rowSelection: {
  //   rowSelection: RowSelectionState;
  //   setRowSelection: OnChangeFn<RowSelectionState>;
  // };
  // pagination: {
  //   pagination: PaginationState;
  //   setPagination: (pagination: PaginationState) => void;
  // };
  // sorting: {
  //   sorting: SortingState;
  //   setSorting: (sorting: SortingState) => void;
  // };
}

export function useTable<TData>({
  data,
  columns,
  initialState,
  total: rowCount,
  // columnFilters,
  // rowSelection,
  pagination,
  sorting,
}: Props<TData>) {
  const table = useReactTable({
    data,
    columns,
    defaultColumn: {
      minSize: 0,
      size: Number.MAX_SAFE_INTEGER,
      maxSize: Number.MAX_SAFE_INTEGER,
    },
    getRowCanExpand: () => true,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    manualPagination: true,

    rowCount,

    initialState,

    // onColumnFiltersChange: columnFilters.setColumnFilters,
    // onRowSelectionChange: rowSelection.setRowSelection,
    onSortingChange: (updater) => {
      if (typeof updater === "function") {
        const newSorting = updater(sorting?.sorting ?? []);
        sorting?.setSorting(newSorting);
      } else {
        sorting?.setSorting(updater);
      }
    },

    onPaginationChange: (updater) => {
      if (typeof updater === "function") {
        if (pagination?.setPagination) {
          const newPagination = updater(pagination.pagination);
          pagination.setPagination(newPagination);
        }
      } else {
        if (pagination?.setPagination) {
          pagination.setPagination(updater);
        }
      }
    },
    state: {
      // columnFilters: columnFilters.columnFilters,
      // rowSelection: rowSelection.rowSelection,
      pagination: pagination?.pagination,
      sorting: sorting?.sorting,
    },
  });

  return { table };
}
