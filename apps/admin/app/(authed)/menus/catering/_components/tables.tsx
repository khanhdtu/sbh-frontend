import PermissionGuard from "@admin/app/_guard/permission";
import { api } from "@admin/trpc/react";
import { createColumnHelper } from "@tanstack/react-table";
import { CateringMenu } from "@workspace/schemas/catering-menu";
import { DataTable } from "@workspace/ui/components/data-table";
import { MenuListStatus } from "@workspace/ui/components/status";
import { useTable } from "@workspace/ui/hooks/use-table";
import { ComponentPropsWithRef, useEffect, useMemo } from "react";
import { toast } from "sonner";
import { useShallow } from "zustand/react/shallow";

import { useCateringTableStore } from "../_store/catering-provider";
import { updatePermission } from "../permission";
import WithActivatedCateringMenuAction from "./action";

const col = createColumnHelper<CateringMenu>();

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
        <WithActivatedCateringMenuAction cateringMenu={row.original} />
      </PermissionGuard>
    ),
  }),
];

type Props = ComponentPropsWithRef<"div">;

export default function MenuCateringTable({ className, ...props }: Props) {
  const queryParams = useCateringTableStore(
    useShallow((state) => ({
      pagination: state.pagination,
      filters: state.filters,
      sort: state.sort,
      setPagination: state.setPagination,
      setSort: state.setSort,
    }))
  );

  const { data, isLoading, error } = api.cateringMenu.getList.useQuery(queryParams);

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
