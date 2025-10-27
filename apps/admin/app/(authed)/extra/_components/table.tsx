import PermissionGuard from "@admin/app/_guard/permission";
import { api } from "@admin/trpc/react";
import { createColumnHelper } from "@tanstack/react-table";
import { Extra, PRICE_MODEL, computeExtraStatus } from "@workspace/schemas/extra";
import { DataTable } from "@workspace/ui/components/data-table";
import { ExtraStatus } from "@workspace/ui/components/status";
import { useTable } from "@workspace/ui/hooks/use-table";
import { ComponentPropsWithRef, useEffect, useMemo } from "react";
import { toast } from "sonner";
import { useShallow } from "zustand/shallow";

import { useExtrasTableStore } from "../_store/extras-provider";
import { updatePermission } from "../permission";
import { ExtraAction } from "./action";

const col = createColumnHelper<Extra>();

export const extraColumns = [
  col.accessor("extra_name", {
    header: "Extra Name",
    cell: ({ row }) => {
      return (
        <div className="flex items-center justify-between text-black">
          <span>{row.original.extra_name}</span>
        </div>
      );
    },
  }),
  col.accessor("price_model", {
    header: "Price Model",
    cell: ({ row }) => {
      return (
        <span>{PRICE_MODEL.find((model) => model.key === row.original.price_model)?.value}</span>
      );
    },
  }),
  col.accessor("price", {
    header: "Price Per Unit",
  }),
  col.accessor("providers.username", {
    header: "1ST Provider Name",
    cell: ({ row }) => {
      return row.original.providers?.[0]?.username || "-";
    },
  }),
  col.accessor("providers.phone", {
    header: "1ST Provider Contact No",
    cell: ({ row }) => {
      return row.original.providers?.[0]?.phone || "-";
    },
  }),
  col.accessor("providers.email", {
    header: "1ST Provider Email",
    cell: ({ row }) => {
      return row.original.providers?.[0]?.email || "-";
    },
  }),
  col.display({
    id: "extra_status",
    header: "Status",
    size: 100,
    cell: ({ row }) => {
      return (
        <div className="flex items-center justify-between">
          <ExtraStatus status={computeExtraStatus(row.original)} />
          <PermissionGuard requirement={updatePermission}>
            <ExtraAction extra={row.original} />
          </PermissionGuard>
        </div>
      );
    },
  }),
];

type Props = ComponentPropsWithRef<"div">;

export default function ExtrasTable({ className, ...props }: Props) {
  const queryParams = useExtrasTableStore(
    useShallow((state) => ({
      pagination: state.pagination,
      filters: state.filters,
      sort: state.sort,
      setPagination: state.setPagination,
      setSort: state.setSort,
    }))
  );
  const { data, isLoading, error } = api.extra.list.useQuery(queryParams);

  const memoData = useMemo(() => data?.data ?? [], [data]);

  const { table } = useTable({
    data: memoData,
    columns: extraColumns,
    total: data?.meta?.pagination?.total ?? 0,
    pagination: {
      pagination: queryParams.pagination!,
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
      isDisabledRow={(row) => row.original.extra_status === "deactivated"}
      {...props}
    />
  );
}
