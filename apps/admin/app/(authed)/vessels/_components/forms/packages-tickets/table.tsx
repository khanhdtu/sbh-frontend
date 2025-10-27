// components/PackageTicketTable.tsx
import { CreatePackagesAndTicketsForm } from "@admin/server/api/schemas/vessel/packages-tickets";
import { Button } from "@workspace/ui/components/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { cn } from "@workspace/ui/lib/utils";
import { Pencil, Trash2Icon } from "lucide-react";

import { PackageTicketDialog } from "./dialog";

type Props = {
  className?: string;
  items: CreatePackagesAndTicketsForm[];
  onValueChange: (items: CreatePackagesAndTicketsForm[]) => void;
  disabled?: boolean;
  readOnly?: boolean;
  type?: string;
};

export const PackageTicketTable = ({
  className,
  items,
  onValueChange,
  disabled,
  readOnly = false,
  type,
}: Props) => {
  const handleRemove = (index: number) => {
    const next = [...items];
    next.splice(index, 1);
    onValueChange(next);
  };

  const update = (index: number, data: CreatePackagesAndTicketsForm) => {
    const next = [...items];
    next[index] = data;
    onValueChange(next);
  };

  // format date table
  const decimalToTimeStr = (decimal: number): string => {
    const totalMinutes = Math.round(decimal * 60);
    const hours24 = Math.floor(totalMinutes / 60) % 24;
    const minutes = totalMinutes % 60;

    const period = hours24 >= 12 ? "PM" : "AM";
    const hour12 = hours24 % 12 === 0 ? 12 : hours24 % 12;

    return `${hour12.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")} ${period}`;
  };

  const getTimeRange = (startDecimal: number, durationDecimal: number): string => {
    const endDecimal = startDecimal + durationDecimal;
    return `${decimalToTimeStr(startDecimal)} - ${decimalToTimeStr(endDecimal)}`;
  };

  return (
    <Table className={cn("w-full", className)}>
      <TableHeader className="bg-table-head-background-default">
        <TableRow>
          <TableHead className="w-2/12">Event/ PH</TableHead>
          <TableHead className="w-2/12">Name</TableHead>
          <TableHead className="w-2/12">Price</TableHead>
          <TableHead className="w-2/12">
            {type == "TICKET" ? "No. of Tickets" : "Max no. of Guests"}
          </TableHead>
          <TableHead className="w-2/12">Charter Duration</TableHead>
          <TableHead className="w-2/12">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.length > 0 ? (
          items.map((item, index) => (
            <TableRow key={index} ignoreHover>
              <TableCell>{item.eventAndHoliday?.name || ""}</TableCell>
              <TableCell>{item.namePackages}</TableCell>
              <TableCell>AUD {item.price}</TableCell>
              <TableCell>{item.maximumNoOfGuest}</TableCell>
              <TableCell>{getTimeRange(item.startTime ?? 0, item.duration ?? 0)}</TableCell>
              <TableCell>
                {!readOnly && (
                  <div className="flex items-center gap-2">
                    <PackageTicketDialog
                      key={index}
                      type={type as "PACKAGE" | "TICKET"}
                      defaultValues={item}
                      onValueChange={(value) => {
                        update(index, value);
                      }}
                      trigger={
                        <Button variant="icon" size="icon" type="button" disabled={disabled}>
                          <Pencil className="h-6 w-6" />
                        </Button>
                      }
                    />
                    <Button
                      variant="icon"
                      size="icon"
                      type="button"
                      onClick={() => handleRemove(index)}
                    >
                      <Trash2Icon className="h-5 w-5" />
                    </Button>
                  </div>
                )}
              </TableCell>
            </TableRow>
          ))
        ) : (
          <TableRow ignoreHover>
            <TableCell colSpan={9} className="text-center">
              No {items[0]?.type?.toLowerCase() || "entries"} found
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
};
