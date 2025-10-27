import PermissionGuard from "@admin/app/_guard/permission";
import { api } from "@admin/trpc/react";
import { createColumnHelper } from "@tanstack/react-table";
import { Beverage } from "@workspace/schemas/menu/beverage";
import { DataTable } from "@workspace/ui/components/data-table";
import { MenuListStatus } from "@workspace/ui/components/status";
import { useTable } from "@workspace/ui/hooks/use-table";
import { ComponentPropsWithoutRef, useEffect, useMemo } from "react";
import { toast } from "sonner";
import { useShallow } from "zustand/react/shallow";

import { useBeverageTableStore } from "../_store/beverage-provider";
import { updatePermission } from "../permission";
import WithActivatedMenuBeverageAction from "./action";

const col = createColumnHelper<Beverage>();

export const menuBeverageColumns = [
  col.accessor("menuName", {
    header: "Name",
  }),
  col.accessor("menuStatus", {
    header: "Status",
    size: 100,
    cell: ({ getValue }) => {
      return (
        <div className="flex items-center justify-between">
          <MenuListStatus status={getValue() ?? "DEACTIVATED"} />
        </div>
      );
    },
  }),
  col.display({
    id: "actions",
    header: "Actions",
    cell: ({ row }) => (
      <PermissionGuard requirement={updatePermission}>
        <WithActivatedMenuBeverageAction beverage={row.original} />
      </PermissionGuard>
    ),
  }),
];

type Props = ComponentPropsWithoutRef<"div">;

export default function MenuBeverageTable({ className, ...props }: Props) {
  const queryParams = useBeverageTableStore(
    useShallow((state) => ({
      pagination: state.pagination,
      filters: state.filters,
      sort: state.sort,
      setPagination: state.setPagination,
      setSort: state.setSort,
    }))
  );

  const { data, isLoading, error } = api.menusBeverage.list.useQuery(queryParams);

  const memoData = useMemo(() => data?.data ?? [], [data]);

  const { table } = useTable({
    data: memoData,
    columns: menuBeverageColumns,
    total: data?.meta?.pagination?.total ?? 0,
    pagination: {
      pagination: {
        pageIndex: queryParams.pagination.pageIndex,
        pageSize: queryParams.pagination.pageSize,
      },
      setPagination: ({ pageIndex, pageSize }) => {
        queryParams.setPagination({ pageIndex, pageSize });
      },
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
      isDisabledRow={(row) => row.original.menuStatus === "DEACTIVATED"}
      {...props}
    />
  );
}
