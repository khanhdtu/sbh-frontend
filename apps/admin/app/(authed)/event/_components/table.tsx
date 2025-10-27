import PermissionGuard from "@admin/app/_guard/permission";
import { EVENT_TYPE } from "@admin/app/utils/constants/event";
import { api } from "@admin/trpc/react";
import { createColumnHelper } from "@tanstack/react-table";
import { CommonCode } from "@workspace/schemas/common-code";
import { Event } from "@workspace/schemas/event";
import { DataTable } from "@workspace/ui/components/data-table";
import { useTable } from "@workspace/ui/hooks/use-table";
import { format } from "date-fns";
import { ComponentPropsWithRef, useEffect, useMemo } from "react";
import { toast } from "sonner";
import { useShallow } from "zustand/shallow";

import { useEventsTableStore } from "../_store/events-provider";
import { updatePermission } from "../permission";
import { EventAction } from "./action";

const col = createColumnHelper<Event>();

const createEventColumns = (eventTypes?: CommonCode[], holidayTypes?: CommonCode[]) => [
  col.accessor("year", {
    header: "Year",
  }),
  col.accessor("type", {
    header: "Type",
    cell: ({ row }) => (
      <span className="text-black">
        {EVENT_TYPE.find((e) => e.key === row.original.type)?.value || row.original.type}
      </span>
    ),
  }),
  col.accessor("event", {
    header: "Public Holiday Name",
    cell: ({ row }) => (
      <span className="text-black">
        {row.original.event === "holiday_other" || row.original.event === "event_other"
          ? row.original.event_name
          : eventTypes?.find((e) => e.key === row.original.event)?.value ||
            holidayTypes?.find((h) => h.key === row.original.event)?.value ||
            row.original.event}
      </span>
    ),
  }),
  col.accessor("start_date", {
    header: "Date",
    cell: ({ row }) => {
      const startDate = row.original.start_date;
      const endDate = row.original.end_date;

      if (!startDate && !endDate) return "-";

      const formattedStart = startDate ? format(startDate, "MMM dd yyyy") : "-";
      const formattedEnd = endDate ? format(endDate, "MMM dd yyyy") : "-";

      return `${formattedStart} - ${formattedEnd}`;
    },
  }),
  col.display({
    header: "Action",
    cell: ({ row }) => (
      <PermissionGuard requirement={updatePermission}>
        <div className="flex items-center justify-between">
          <EventAction event={row.original} holidayTypes={holidayTypes} eventTypes={eventTypes} />
        </div>
      </PermissionGuard>
    ),
  }),
];

type Props = ComponentPropsWithRef<"div"> & {
  holidayTypes?: CommonCode[];
  eventTypes?: CommonCode[];
};

export default function EventsTable({ className, holidayTypes, eventTypes, ...props }: Props) {
  const queryParams = useEventsTableStore(
    useShallow((state) => ({
      pagination: state.pagination,
      filters: state.filters,
      sort: state.sort,
      setPagination: state.setPagination,
      setSort: state.setSort,
    }))
  );
  const { data, isLoading, error } = api.event.list.useQuery(queryParams);

  const memoData = useMemo(() => data?.data ?? [], [data]);
  const eventColumns = useMemo(
    () => createEventColumns(eventTypes, holidayTypes),
    [eventTypes, holidayTypes]
  );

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
