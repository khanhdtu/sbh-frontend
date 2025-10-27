import PermissionGuard from "@admin/app/_guard/permission";
import { api } from "@admin/trpc/react";
import { createColumnHelper } from "@tanstack/react-table";
import { Promotion } from "@workspace/schemas/promotion";
import { DataTable } from "@workspace/ui/components/data-table";
import { PromotionStatus } from "@workspace/ui/components/status";
import { useTable } from "@workspace/ui/hooks/use-table";
import { format } from "date-fns";
import { ComponentPropsWithoutRef, useEffect, useMemo } from "react";
import { toast } from "sonner";
import { useShallow } from "zustand/react/shallow";

import { usePromotionsTableStore } from "../_store/promotions-provider";
import { updatePermission } from "../permission";
import { PromotionAction } from "./action";

const col = createColumnHelper<Promotion>();

export const promotionColumns = [
  col.accessor("promotion_name", {
    header: "Promotion Name",
  }),
  col.accessor("discount_type", {
    header: "Discount Type",
  }),
  col.accessor("discount_value", {
    header: "Discount Value",
    cell: ({ row }: { row: { original: Promotion } }) => {
      const type = row.original.discount_type;
      if (type === "Percentage Reduction") {
        return row.original.discount_value != null ? `${row.original.discount_value}%` : "-";
      } else if (type === "New Price") {
        return row.original.discount_value != null ? `${row.original.discount_value} AUD` : "-";
      }
      return "-";
    },
  }),
  col.accessor("start_date", {
    id: "duration",
    header: "Duration",
    cell: ({ row }) => {
      const start = new Date(row.original.start_date);
      const end = new Date(row.original.end_date);

      const formatDate = (date: Date) => (isNaN(date.getTime()) ? "-" : format(date, "MMM d yyyy"));

      return `${formatDate(start)} - ${formatDate(end)}`;
    },
    sortingFn: (rowA, rowB) => {
      const a = new Date(rowA.original.start_date).getTime();
      const b = new Date(rowB.original.start_date).getTime();
      return a - b;
    },
  }),

  // col.accessor("eligible_vessels", {
  //   header: "Eligible Vessels",
  //   cell: ({ getValue }) => {
  //     const vessels = getValue();
  //     return Array.isArray(vessels) ? vessels.map((vessel) => vessel.vessel_name).join(", ") : "-";
  //   },
  // }),
  col.accessor("promotion_status", {
    header: "Status",
    size: 100,
    cell: ({ getValue }) => {
      return (
        <div className="flex items-center justify-between">
          <PromotionStatus status={getValue() ?? "deactivated"} />
        </div>
      );
    },
  }),
  col.display({
    id: "actions",
    header: "Actions",
    cell: ({ row }) => (
      <PermissionGuard requirement={updatePermission}>
        <PromotionAction promotion={row.original} />
      </PermissionGuard>
    ),
  }),
];

type Props = ComponentPropsWithoutRef<"div">;

export default function PromotionsTable({ className, ...props }: Props) {
  const queryParams = usePromotionsTableStore(
    useShallow((state) => ({
      pagination: state.pagination,
      filters: state.filters,
      sort: state.sort,
      setPagination: state.setPagination,
      setSort: state.setSort,
    }))
  );

  const { data, isLoading, error } = api.promotion.list.useQuery(queryParams);

  const memoData = useMemo(() => data?.data ?? [], [data]);

  const { table } = useTable({
    data: memoData,
    columns: promotionColumns,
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
              id: queryParams.sort.sortBy === "start_date" ? "duration" : queryParams.sort.sortBy,
              desc: queryParams.sort.sortOrder === "desc",
            },
          ]
        : [],
      setSorting: (sorting) => {
        if (sorting.length > 0) {
          const frontendId = sorting[0].id;
          const apiField = frontendId === "duration" ? "start_date" : frontendId;

          queryParams.setSort({
            sortBy: apiField,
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
      isDisabledRow={(row) => row.original.promotion_status === "deactivated"}
      {...props}
    />
  );
}
