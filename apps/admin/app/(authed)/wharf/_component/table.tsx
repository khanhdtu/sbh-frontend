import { api } from "@admin/trpc/react";
import { createColumnHelper } from "@tanstack/react-table";
import { CustomWharf } from "@workspace/schemas/wharf";
import { DataTable } from "@workspace/ui/components/data-table";
import { useTable } from "@workspace/ui/hooks/use-table";
import { ComponentPropsWithRef, useEffect, useMemo } from "react";
import { toast } from "sonner";
import { useShallow } from "zustand/shallow";

import { useCustomWharfTableStore } from "../_store/wharves-provider";
import { CustomWharfAction } from "./action";

const col = createColumnHelper<CustomWharf>();

export const customWharfColumns = [
  col.accessor("displayName", {
    header: "Wharf Name",
  }),
  col.display({
    header: "Action",
    cell: ({ row }) => (
      <div className="flex items-center justify-between">
        <CustomWharfAction customWharf={row.original} />
      </div>
    ),
  }),
];

type Props = ComponentPropsWithRef<"div">;

export default function CustomWharfTable({ className, ...props }: Props) {
  const queryParams = useCustomWharfTableStore(
    useShallow((state) => ({
      pagination: state.pagination,
      filters: state.filters,
      sort: state.sort,
      setPagination: state.setPagination,
      setSort: state.setSort,
    }))
  );
  const { data, isLoading, error } = api.wharves.list.useQuery(queryParams);

  const memoData = useMemo(() => data?.data ?? [], [data]);

  const { table } = useTable({
    data: memoData,
    columns: customWharfColumns,
    total: data?.meta?.pagination?.total ?? 0,
    pagination: {
      pagination: queryParams.pagination,
      setPagination: queryParams.setPagination,
    },
    sorting: {
      sorting: queryParams.sort
        ? [
            {
              id: queryParams.sort.sortBy,
              desc: queryParams.sort.sortOrder === "desc",
            },
          ]
        : [],
      setSorting: (sorting) => {
        if (sorting.length > 0) {
          queryParams.setSort({
            sortBy: sorting[0].id,
            sortOrder: sorting[0].desc ? "desc" : "asc",
          });
        } else {
          queryParams.setSort(undefined);
        }
      },
    },
  });
  useEffect(() => {
    if (error) {
      toast.error(error?.message);
    }
  }, [error]);

  return (
    <DataTable
      className={className}
      stickyHeader
      table={table}
      isLoading={isLoading}
      // isDisabledRow={(row) => row.original.status === "deactivated"}
      {...props}
    />
  );
}
