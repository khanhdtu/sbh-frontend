import PermissionGuard from "@admin/app/_guard/permission";
import { EVENT_HOLIDAY_TYPE } from "@admin/app/utils/constants/event";
import { api } from "@admin/trpc/react";
import { createColumnHelper } from "@tanstack/react-table";
import { EventHoliday } from "@workspace/schemas/event-holiday";
import { DataTable } from "@workspace/ui/components/data-table";
import { useTable } from "@workspace/ui/hooks/use-table";
import { format } from "date-fns";
import { ComponentPropsWithoutRef, useEffect, useMemo } from "react";
import { toast } from "sonner";
import { useShallow } from "zustand/shallow";

import { useEventsTableStore } from "../_store/events-provider";
import { updatePermission } from "../permission";
import { EventHolidayAction } from "./action";

const col = createColumnHelper<EventHoliday>();

const createEventColumns = () => [
  col.accessor("type", {
    header: "Type",
    cell: ({ row }) => (
      <span className="text-black">
        {EVENT_HOLIDAY_TYPE.find((e) => e.key === row.original.type)?.value || row.original.type}
      </span>
    ),
  }),
  col.accessor("name", {
    header: "Public Holiday Name",
    cell: ({ row }) => <span className="text-black">{row.original.name || ""}</span>,
  }),
  col.accessor("datetimes", {
    header: "Date",
    cell: ({ row }) => {
      if (row.original.type === "OCCASION") return "-";

      const datetimes = row.original.datetimes ?? [];

      if (!datetimes.length) return "-";

      return (
        <div className="flex flex-col">
          {datetimes.map((dt, i) => {
            const formattedStart = dt.startDate
              ? format(new Date(dt.startDate), "MMM dd yyyy")
              : "-";
            const formattedEnd = dt.endDate ? format(new Date(dt.endDate), "MMM dd yyyy") : "-";

            return (
              <span key={i} className="mb-2 last:mb-0">
                {formattedStart} - {formattedEnd}
              </span>
            );
          })}
        </div>
      );
    },
  }),
  col.display({
    header: "Action",
    cell: ({ row }) => (
      <PermissionGuard requirement={updatePermission}>
        <div className="flex items-center justify-between">
          <EventHolidayAction event={row.original} />
        </div>
      </PermissionGuard>
    ),
  }),
];
type Props = ComponentPropsWithoutRef<"div">;

export default function EventsTable({ className, ...props }: Props) {
  const queryParams = useEventsTableStore(
    useShallow((state) => ({
      pagination: state.pagination,
      filters: state.filters,
      sort: state.sort,
      setPagination: state.setPagination,
      setSort: state.setSort,
    }))
  );
  const { data, isLoading, error } = api.eventHoliday.list.useQuery(queryParams);

  const memoData = useMemo(() => data?.data ?? [], [data]);
  const eventColumns = useMemo(() => createEventColumns(), []);

  const { table } = useTable({
    data: memoData,
    columns: eventColumns,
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
