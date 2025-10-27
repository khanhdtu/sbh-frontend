import { Vessel } from "@workspace/schemas/vessel";
import { Button } from "@workspace/ui/components/button";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { Table } from "@workspace/ui/components/table";
import { cn } from "@workspace/ui/lib/utils";
import { Box, TableOfContents, Ticket } from "lucide-react";

import { PackageDialog } from "../dialogs/package-dialog";

type Props = {
  vessel: Vessel;
} & React.ComponentProps<"div">;

export const PackageAndTicketDetail = ({ vessel, className, ...props }: Props) => {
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

  const packages = vessel.packagesAndTickets?.filter((i) => i.type === "PACKAGE") ?? [];
  const tickets = vessel.packagesAndTickets?.filter((i) => i.type === "TICKET") ?? [];

  return (
    <div className={cn(className)} {...props}>
      <div className="mt-10">
        <div className="text-muted-foreground flex cursor-pointer items-center gap-1 text-xl font-normal">
          <Box className="border-icon-default text-icon-default mr-2 size-10 rounded-full border p-2" />
          Packages
        </div>
        <div className="mt-5">
          <Table className={cn("w-full", className)}>
            <TableHeader className="bg-table-head-background-default">
              <TableRow>
                <TableHead className="w-1/5">EVENT/PH</TableHead>
                <TableHead className="w-1/5">NAME</TableHead>
                <TableHead className="w-1/5">PRICE</TableHead>
                <TableHead className="w-1/5">MAX NO. OF GUESTS</TableHead>
                <TableHead className="w-1/5">CHARTER DURATION</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!!packages?.length ? (
                packages.map((item, index) => (
                  <TableRow key={`package-${index}`} ignoreHover>
                    <TableCell>{item.eventAndHoliday?.name ?? "-"}</TableCell>
                    <TableCell>{item.namePackages ?? "-"}</TableCell>
                    <TableCell>{item.price ?? "-"}</TableCell>
                    <TableCell>{item.maximumNoOfGuest ?? "-"}</TableCell>
                    <TableCell>
                      <div className="flex items-center justify-between">
                        {getTimeRange(item.startTime, item.duration) ?? "-"}
                        <PackageDialog data={item} type="PACKAGE" asChild vessel={vessel}>
                          <Button variant="ghost" size="xs">
                            <TableOfContents />
                          </Button>
                        </PackageDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow ignoreHover>
                  <TableCell colSpan={7} className="text-center">
                    No packages found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        <div className="mt-10">
          <div className="text-muted-foreground flex cursor-pointer items-center gap-1 text-xl font-normal">
            <Ticket className="border-icon-default text-icon-default mr-2 size-10 rounded-full border p-2" />
            Ticketed Charter
          </div>
          <div className="mt-5">
            <Table className={cn("w-full", className)}>
              <TableHeader className="bg-table-head-background-default">
                <TableRow>
                  <TableHead className="w-1/5">EVENT/PH</TableHead>
                  <TableHead className="w-1/5">NAME</TableHead>
                  <TableHead className="w-1/5">PRICE</TableHead>
                  <TableHead className="w-1/5">MAX NO. OF GUESTS</TableHead>
                  <TableHead className="w-1/5">CHARTER DURATION</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!!tickets?.length ? (
                  tickets.map((item, index) => (
                    <TableRow key={`ticket-${index}`} ignoreHover>
                      <TableCell>{item.eventAndHoliday?.name ?? "-"}</TableCell>
                      <TableCell>{item.namePackages ?? "-"}</TableCell>
                      <TableCell>{item.price ?? "-"}</TableCell>
                      <TableCell>{item.maximumNoOfGuest ?? "-"}</TableCell>
                      <TableCell>
                        <div className="flex items-center justify-between">
                          {getTimeRange(item.startTime, item.duration) ?? "-"}
                          <PackageDialog data={item} type="TICKET" asChild vessel={vessel}>
                            <Button variant="ghost" size="xs">
                              <TableOfContents />
                            </Button>
                          </PackageDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow ignoreHover>
                    <TableCell colSpan={5} className="text-center">
                      No ticketed charter found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  );
};
