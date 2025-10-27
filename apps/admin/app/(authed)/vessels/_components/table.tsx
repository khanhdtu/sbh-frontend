import Forbidden from "@admin/app/_components/forbidden";
import PermissionGuard from "@admin/app/_guard/permission";
import { api } from "@admin/trpc/react";
import { createColumnHelper } from "@tanstack/react-table";
import { VesselAndVesselPost } from "@workspace/schemas/vessel";
import { DataTable } from "@workspace/ui/components/data-table";
import { VesselStatus } from "@workspace/ui/components/status";
import { useTable } from "@workspace/ui/hooks/use-table";
import { format } from "date-fns";
import { ComponentPropsWithRef, useEffect, useMemo } from "react";
import { toast } from "sonner";
import { useShallow } from "zustand/shallow";

import { useVesselsTableStore } from "../_store/vessels-provider";
import { updatePermission } from "../permission";
import VesselAction from "./action";

const col = createColumnHelper<VesselAndVesselPost>();

export const vesselColumns = [
  col.accessor("vesselName", {
    header: "Vessel Name",
    cell: ({ row }) => {
      return row.original.vesselName;
    },
  }),
  col.accessor("vesselStatus", {
    header: "Status",
    size: 100,
    cell: ({ getValue }) => {
      return <VesselStatus status={getValue()} />;
    },
  }),
  col.accessor("updatedAt", {
    header: "Last Updated At",
    cell: ({ getValue }) => {
      return getValue() ? format(getValue(), "MMM dd yyyy - hh:mm a") : "-";
    },
  }),
  col.accessor("vesselPosts.updatedAt", {
    header: "Last Content Updated At",
    cell: ({ getValue }) => {
      return getValue() ? format(getValue(), "MMM dd yyyy - hh:mm a") : "-";
    },
  }),
  col.display({
    header: "Action",
    size: 120,
    cell: ({ row }) => (
      <PermissionGuard requirement={updatePermission} fallback={<Forbidden />}>
        <div className="flex items-center justify-between">
          <VesselAction vessel={row.original} />
        </div>
      </PermissionGuard>
    ),
  }),
];

type Props = ComponentPropsWithRef<"div">;

export default function VesselsTable({ className, ...props }: Props) {
  const queryParams = useVesselsTableStore(
    useShallow((state) => ({
      pagination: state.pagination,
      filters: state.filters,
      sort: state.sort,
      setPagination: state.setPagination,
      setSort: state.setSort,
    }))
  );
  const { data, isLoading, error } = api.vessel.tableList.useQuery(queryParams);

  const memoData = useMemo(() => data?.data ?? [], [data]);

  const { table } = useTable({
    data: memoData,
    columns: vesselColumns,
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
      isDisabledRow={(row) => row.original.vesselStatus === "DEACTIVATED"}
      {...props}
    />
  );
}
