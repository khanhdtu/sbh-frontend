import PermissionGuard from "@admin/app/_guard/permission";
import { AllowedSortField } from "@admin/server/api/schemas/admin";
import { api } from "@admin/trpc/react";
import { createColumnHelper } from "@tanstack/react-table";
import { User, computeUserStatus } from "@workspace/schemas/user";
import { DataTable } from "@workspace/ui/components/data-table";
import { UserStatus } from "@workspace/ui/components/status";
import { useTable } from "@workspace/ui/hooks/use-table";
import { format } from "date-fns";
import { ComponentPropsWithRef, useEffect, useMemo } from "react";
import { toast } from "sonner";
import { useShallow } from "zustand/shallow";

import { useAdminsTableStore } from "../_store/admins-provider";
import { updatePermission } from "../permission";
import { AdminAction } from "./action";

const col = createColumnHelper<User>();

export const adminColumns = [
  col.accessor("name", {
    header: "Name",
  }),
  col.accessor("email", {
    header: "Email",
  }),
  col.accessor("role.name", {
    enableSorting: false,
    header: "Role",
  }),
  col.accessor("phone", {
    header: "Phone",
  }),
  col.accessor("createdAt", {
    header: "Created Date",
    cell: ({ getValue }) => {
      return getValue() ? format(getValue(), "dd/MM/yyyy") : "-";
    },
  }),
  col.display({
    id: "status",
    header: "Status",
    size: 100,
    cell: ({ row }) => {
      return (
        <div className="flex items-center justify-between">
          <UserStatus status={computeUserStatus(row.original)} />
          <PermissionGuard requirement={updatePermission}>
            <AdminAction user={row.original} />
          </PermissionGuard>
        </div>
      );
    },
  }),
];

type Props = ComponentPropsWithRef<"div">;

export default function AdminsTable({ className, ...props }: Props) {
  const queryParams = useAdminsTableStore(
    useShallow((state) => ({
      pagination: state.pagination,
      filters: state.filters,
      sort: state.sort,
      setPagination: state.setPagination,
      setSort: state.setSort,
    }))
  );

  const { data, isLoading, error } = api.admin.list.useQuery(queryParams);

  const memoData = useMemo(() => data?.data ?? [], [data]);

  const { table } = useTable({
    data: memoData,
    columns: adminColumns,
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
            sortBy: sorting[0].id as keyof AllowedSortField,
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
