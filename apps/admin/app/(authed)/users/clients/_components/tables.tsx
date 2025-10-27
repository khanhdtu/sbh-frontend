import PermissionGuard from "@admin/app/_guard/permission";
import { api } from "@admin/trpc/react";
import { createColumnHelper } from "@tanstack/react-table";
import { User, computeUserStatus } from "@workspace/schemas/user";
import { DataTable } from "@workspace/ui/components/data-table";
import { UserStatus } from "@workspace/ui/components/status";
import { useTable } from "@workspace/ui/hooks/use-table";
import { ComponentPropsWithRef, useEffect, useMemo } from "react";
import { toast } from "sonner";
import { useShallow } from "zustand/shallow";

import { useClientsTableStore } from "../_store/clients-provider";
import { editPermission } from "../permission";
import { ClientAction } from "./action";

const col = createColumnHelper<User>();

export const clientColumns = [
  col.accessor("name", {
    header: "Client Name",
  }),
  col.accessor("companyName", {
    header: "Company Name",
  }),
  col.accessor("email", {
    header: "Email Address",
  }),
  col.accessor("phone", {
    header: "Contact Number",
  }),
  col.accessor("averageRating", {
    header: "Average Rating",
  }),
  col.display({
    id: "status",
    header: "Status",
    size: 100,
    cell: ({ row }) => {
      return (
        <div className="flex items-center justify-between">
          <UserStatus status={computeUserStatus(row.original)} />
          <PermissionGuard requirement={editPermission}>
            <ClientAction user={row.original} />
          </PermissionGuard>
        </div>
      );
    },
  }),
];

type Props = ComponentPropsWithRef<"div">;

export default function ClientsTable({ className, ...props }: Props) {
  const queryParams = useClientsTableStore(
    useShallow((state) => ({
      pagination: state.pagination,
      filters: state.filters,
      sort: state.sort,
      setPagination: state.setPagination,
      setSort: state.setSort,
    }))
  );

  const { data, isLoading, error } = api.clientUser.list.useQuery(queryParams);

  const memoData = useMemo(() => data?.data ?? [], [data]);

  const { table } = useTable({
    data: memoData,
    columns: clientColumns,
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
      isDisabledRow={(row) => computeUserStatus(row.original) === "deactivated"}
      {...props}
    />
  );
}
