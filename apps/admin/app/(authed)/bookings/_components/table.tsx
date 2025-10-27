import { useUser } from "@admin/app/_hooks/session";
import { numberToHoursV } from "@admin/app/utils/time";
import { api } from "@admin/trpc/react";
import { createColumnHelper } from "@tanstack/react-table";
import { Booking, computeBookingStatus } from "@workspace/schemas/booking";
import { DataTable } from "@workspace/ui/components/data-table";
import { BookingStatus } from "@workspace/ui/components/status";
import { useTable } from "@workspace/ui/hooks/use-table";
import { format } from "date-fns";
import { CircleAlert } from "lucide-react";
import { ComponentPropsWithRef, useEffect, useMemo } from "react";
import { toast } from "sonner";
import { useShallow } from "zustand/shallow";

import { useBookingsTableStore } from "../_store/bookings-provider";
import { BookingAction } from "./action";

const col = createColumnHelper<Booking>();

export const createBookingColumns = (userRole?: string) => {
  const isAdmin = userRole !== "vessel_manager" && userRole !== "service_provider";

  const baseColumns = [
    col.accessor("refId", {
      header: "Ref No",
      cell: ({ row }) => {
        return (
          <div className="flex items-center justify-between text-black">
            <span>{row.original.refId}</span>
          </div>
        );
      },
    }),
    col.accessor(
      (row) => {
        const original: any = row as any;
        return original?.clients?.[0]?.name ?? original?.client?.name ?? "-";
      },
      {
        id: "clientName",
        header: "Client Name",
      }
    ),
    col.accessor("createdAt", {
      header: "Enquiry Date",
      cell: ({ row }) => {
        const v = (row.original as any)?.createdAt as string | number | Date | undefined;
        if (!v) return <span>-</span>;
        const d: Date = v instanceof Date ? v : new Date(v);
        return <span>{format(d as Date, "MMM dd yyyy")}</span>;
      },
    }),
    col.accessor("charterDate", {
      header: "Charter Date",
      cell: ({ row }) => {
        return <span>{format(row.original.charterDate, "MMM dd yyyy")}</span>;
      },
    }),
    col.accessor("charterStartTime", {
      header: "Duration",
      cell: ({ row }) => {
        const { charterStartTime, charterEndTime } = row.original;

        if (!charterStartTime && !charterEndTime) return "-";

        const format = (val?: number | string) =>
          val !== undefined && val !== null ? numberToHoursV(Number(val)) : "N/A";

        return `${format(charterStartTime)} - ${format(charterEndTime)}`;
      },
    }),

    col.accessor("vessel.vesselName", {
      header: "Vessel Name",
      cell: ({ row }) => {
        return <span>{row.original.vessel?.vesselName || "-"}</span>;
      },
    }),
    // Conditionally include Remaining Fee column for admin users only
    ...(isAdmin
      ? [
          col.accessor("totalFee", {
            header: "Remaining Fee",
            cell: ({ row }) => {
              return <span>{`AUD ${row.original.totalFee}`}</span>;
            },
          }),
        ]
      : []),
    col.accessor("charterType", {
      header: "Charter Type",
      cell: ({ row }) => {
        return <span>{row.original.charterType.replace("_", " ") || "-"}</span>;
      },
    }),
    col.display({
      id: "booking_status",
      header: "Status",
      size: 100,
      cell: ({ row }) => {
        return (
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center flex-1">
              <div className="grid grid-cols-[auto_auto] items-center">
                <BookingStatus status={computeBookingStatus(row.original)} />
              </div>
            </div>
            <div className="justify-self-start">
              {row.original.bookingTransactions.find(
                (transaction: any) => transaction.transactionStatus === "PENDING_PAYMENT"
              ) && <CircleAlert className="text-gray-500" />}
            </div>
            <div className="flex items-center ml-5">
              <BookingAction booking={row.original} isAdmin={isAdmin} />
            </div>
          </div>
        );
      },
    }),
  ];

  return baseColumns;
};

type Props = ComponentPropsWithRef<"div">;

export default function BookingTable({ className, ...props }: Props) {
  const { user } = useUser();
  const userRole = user?.role?.type;

  const queryParams = useBookingsTableStore(
    useShallow((state) => ({
      pagination: state.pagination,
      filters: state.filters,
      sort: state.sort,
      setPagination: state.setPagination,
      setSort: state.setSort,
    }))
  );
  const { data, isLoading, error } = api.booking.list.useQuery(queryParams);

  const memoData = useMemo(() => data?.data ?? [], [data]);

  const { table } = useTable({
    data: memoData,
    columns: createBookingColumns(userRole),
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
      // isDisabledRow={(row) => row.original.booking_status === "deactivated"}
      {...props}
    />
  );
}
