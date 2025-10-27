import { formatDayRanges, formatMonthRanges } from "@client/app/utils/time";
import { Vessel } from "@workspace/schemas/vessel";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { Table } from "@workspace/ui/components/table";
import { cn } from "@workspace/ui/lib/utils";

type Props = {
  vessel: Vessel;
} & React.ComponentProps<"div">;

export const AdditionalServiceDetail = ({ vessel, className, ...props }: Props) => {
  return (
    <div className={cn(className)} {...props}>
      <div className="ml-5">
        <div className="mt-5">
          <Table className={cn("w-full", className)}>
            <TableHeader className="bg-table-head-background-default">
              <TableRow>
                <TableHead>EXTRAS</TableHead>
                <TableHead>DAY</TableHead>
                <TableHead>MONTH</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!!vessel.additionalServices?.length ? (
                vessel.additionalServices?.map((item, index) => (
                  <TableRow key={`additional-service-${index}`}>
                    <TableCell>{item?.extra?.extra_name ?? "-"}</TableCell>
                    <TableCell>{formatDayRanges(item.days.split(",") || [])}</TableCell>
                    <TableCell>{formatMonthRanges(item.months.split(",") || [])}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow ignoreHover>
                  <TableCell colSpan={6} className="text-center">
                    No additional services found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
};
