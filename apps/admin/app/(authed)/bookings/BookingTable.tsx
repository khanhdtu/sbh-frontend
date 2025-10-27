import { createColumnHelper } from "@tanstack/react-table";
import { DataTable } from "@workspace/ui/components/data-table";
import { useTable } from "@workspace/ui/hooks/use-table";
import { cn } from "@workspace/ui/lib/utils";
import { ComponentPropsWithRef } from "react";

const col = createColumnHelper<any>();

export const bookingColumns = [
  col.display({
    header: "Ref No",
    cell: ({ row }) => row.original.refNo,
  }),
  col.display({
    header: "client name",
    cell: ({ row }) => (
      <span className="text-table-text-primary font-medium">{row.original.clientName}</span>
    ),
  }),
  col.display({
    header: "enquiry date",
    cell: ({ row }) => row.original.enquiryDate,
  }),
  col.display({
    header: "charter date",
    cell: ({ row }) => row.original.charterDate,
  }),
  col.display({
    header: "duration",
    cell: ({ row }) => row.original.duration,
  }),
  col.display({
    header: "vessel name",
    cell: ({ row }) => row.original.vesselName,
  }),
  col.display({
    header: "remaining fee",
    cell: ({ row }) => row.original.remainingFee,
  }),
  col.display({
    header: "status",
    cell: ({ row }) => row.original.status,
  }),
];

type Props = ComponentPropsWithRef<"div">;

export default function BookingTable({ className, ...props }: Props) {
  const fake_data = [
    {
      refNo: "1234567890",
      clientName: "John Doe",
      enquiryDate: "2021-01-01",
      charterDate: "2021-01-01",
      duration: "10 days",
      vesselName: "Vessel 1",
      remainingFee: "1000",
      status: "pending",
    },
    {
      refNo: "1234567890",
      clientName: "John Doe",
      enquiryDate: "2021-01-01",
      charterDate: "2021-01-01",
    },
    {
      refNo: "1234567890",
      clientName: "John Doe",
      enquiryDate: "2021-01-01",
      charterDate: "2021-01-01",
      duration: "10 days",
    },
    {
      refNo: "1234567890",
      clientName: "John Doe",
      enquiryDate: "2021-01-01",
      charterDate: "2021-01-01",
      duration: "10 days",
    },
    {
      refNo: "1234567890",
      clientName: "John Doe",
      enquiryDate: "2021-01-01",
      charterDate: "2021-01-01",
      duration: "10 days",
    },
    {
      refNo: "1234567890",
      clientName: "John Doe",
      enquiryDate: "2021-01-01",
      charterDate: "2021-01-01",
      duration: "10 days",
    },
    {
      refNo: "1234567890",
      clientName: "John Doe",
      enquiryDate: "2021-01-01",
      charterDate: "2021-01-01",
      duration: "10 days",
    },
    {
      refNo: "1234567890",
      clientName: "John Doe",
      enquiryDate: "2021-01-01",
      charterDate: "2021-01-01",
      duration: "10 days",
    },
  ];

  const { table } = useTable({
    data: fake_data,
    columns: bookingColumns,
    total: fake_data.length,
  });

  return <DataTable stickyHeader table={table} className={cn("p-5", className)} {...props} />;
}
