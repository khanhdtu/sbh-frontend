import { api } from "@admin/trpc/react";
import { createColumnHelper } from "@tanstack/react-table";
import { Staff } from "@workspace/schemas/staff";
import { DataTable } from "@workspace/ui/components/data-table";
import { StaffStatus } from "@workspace/ui/components/status";
import { useTable } from "@workspace/ui/hooks/use-table";
import { ComponentPropsWithRef, useEffect, useMemo } from "react";
import { toast } from "sonner";
import { useShallow } from "zustand/shallow";

import { useStaffTableStore } from "../_store/staff-provider";
import { StaffAction } from "./action";

const col = createColumnHelper<Staff>();

export const staffColumns = [
  col.accessor("name", {
    header: "Name",
  }),
  col.accessor("isActive", {
    header: "Status",
    size: 100,
    cell: ({ getValue }) => {
      return (
        <div className="flex items-center justify-between">
          <StaffStatus status={getValue() ? "ACTIVATED" : "DEACTIVATED"} />
        </div>
      );
    },
  }),
  col.display({
    header: "Action",
    cell: ({ row }) => (
      <div className="flex items-center justify-between">
        <StaffAction staff={row.original} />
      </div>
    ),
  }),
];

type Props = ComponentPropsWithRef<"div">;

export default function StaffTable({ className, ...props }: Props) {
  const queryParams = useStaffTableStore(
    useShallow((state) => ({
      pagination: state.pagination,
      filters: state.filters,
      sort: state.sort,
      setPagination: state.setPagination,
      setSort: state.setSort,
    }))
  );
  const { data, isLoading, error } = api.staff.list.useQuery(queryParams);

  const memoData = useMemo(() => data?.data ?? [], [data]);

  const { table } = useTable({
    data: memoData,
    columns: staffColumns,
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
