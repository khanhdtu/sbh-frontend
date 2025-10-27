import { formatDayRanges, formatMonthRanges, numberToHoursV } from "@admin/app/utils/time";
import { MinimumSubTotalsFormItem } from "@admin/server/api/schemas/vessel/minimum-subtotal";
import { Vessel } from "@workspace/schemas/vessel";
import { Checkbox } from "@workspace/ui/components/checkbox";
import { Detail } from "@workspace/ui/components/detail";
import { Label } from "@workspace/ui/components/label";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { Table } from "@workspace/ui/components/table";
import { cn } from "@workspace/ui/lib/utils";
import { Ship } from "lucide-react";

type Props = {
  vessel: Vessel;
} & React.ComponentProps<"div">;

export const GeneralInformationDetail = ({ vessel, className, ...props }: Props) => {
  function normalizeWharfListFromApi(wharfList: any[]): any[] {
    return wharfList.map((item) => ({
      display_name: item.wharf ? item.wharf.displayName : "",
      lat: item.wharf ? item.wharf.lat : "",
      lon: item.wharf ? item.wharf.lon : "",
      price: item.price ?? 0,
    }));
  }
  const wharfList = normalizeWharfListFromApi(vessel.wharf as any);
  return (
    <div className={cn(className)} {...props}>
      <div className="text-muted-foreground flex cursor-pointer items-center gap-1 text-xl font-normal">
        <Ship className="border-icon-default text-icon-default mr-2 size-10 rounded-full border p-2" />
        General Information
      </div>
      <div className="grid-form mt-5">
        <Detail label="Name" value={vessel.vesselName} />
        <div className="flex items-center gap-2">
          <Checkbox
            id="allowTicketedCharter"
            checked={vessel.allowTicketedCharter}
            className="h-5 w-5"
          />
          <Label className="text-input-text-filled" htmlFor="allowTicketedCharter">
            Allow Ticketed Charter?
          </Label>
        </div>
        {/* <Detail label="Selectable Wharves" value={vessel.selectableWharves} /> */}
        <Detail label="" value="" />
        <Detail label="Google Calendar URL" value={vessel.googleCalendarURL ?? ""} />
        <Detail label="" value="" />
      </div>
      <div className="mt-10">
        <div className="text-muted-foreground flex cursor-pointer items-center gap-1 text-xl font-normal">
          <Ship className="border-icon-default text-icon-default mr-2 size-10 rounded-full border p-2" />
          Hourly Rate Rules
        </div>
        <div className="mt-5">
          <Table className={cn("w-full", className)}>
            <TableHeader className="bg-table-head-background-default">
              <TableRow>
                <TableHead className="w-1/6">Days</TableHead>
                <TableHead className="w-1/6">Months</TableHead>
                <TableHead className="w-1/6">Guest Limit</TableHead>
                <TableHead className="w-1/6">Evening</TableHead>
                <TableHead className="w-1/6">Minimum & Maximum Charter Time</TableHead>
                <TableHead className="w-1/6">Price Per Hour(AUD)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!!vessel.hourlyRateRules?.length ? (
                vessel.hourlyRateRules.map((rule, ruleIndex) => {
                  return (
                    <TableRow key={`service-rule-${ruleIndex}`} ignoreHover>
                      <TableCell>{formatDayRanges(rule.days.split(",") || [])}</TableCell>
                      <TableCell>{formatMonthRanges(rule.months.split(",") || [])}</TableCell>
                      <TableCell>{`${rule.minGuest ?? ""} - ${rule.maxGuest ?? ""}`}</TableCell>
                      <TableCell>{rule.evening ? "Yes" : "No"}</TableCell>
                      <TableCell>{`${rule.minCharter ?? ""} - ${rule.maxCharter ?? ""}`}</TableCell>
                      <TableCell>{`AUD ${rule.pricePerHour || "-"}`}</TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow ignoreHover>
                  <TableCell colSpan={7} className="text-center">
                    No hourly rate rules found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <div className="mt-10">
          <div className="text-muted-foreground flex cursor-pointer items-center gap-1 text-xl font-normal">
            <Ship className="border-icon-default text-icon-default mr-2 size-10 rounded-full border p-2" />
            Minimum Subtotal
          </div>
          <div className="mt-5">
            <Table>
              <TableHeader className="bg-table-head-background-default">
                <TableRow className="uppercase">
                  <TableHead className="w-2/12 px-4">DAY</TableHead>
                  <TableHead className="w-2/12 px-4">MONTH</TableHead>
                  <TableHead className="w-2/12">Start Time</TableHead>
                  <TableHead className="w-1/12">End Time</TableHead>
                  <TableHead className="w-1/12">Minimum Spending Subtotal</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="text-table-text-primary">
                {!!vessel.minimumSubTotals?.length ? (
                  vessel.minimumSubTotals.map((minimumSubTotals: MinimumSubTotalsFormItem) => (
                    <TableRow key={minimumSubTotals.id}>
                      <TableCell className="w-2/12 px-4">
                        {formatDayRanges(minimumSubTotals.days.split(",") || [])}
                      </TableCell>
                      <TableCell className="w-2/12 px-4">
                        {formatMonthRanges(minimumSubTotals.months.split(",") || [])}
                      </TableCell>
                      <TableCell className="w-2/12">{`${numberToHoursV(Number(minimumSubTotals.startTime)) ?? ""}`}</TableCell>
                      <TableCell className="w-1/12">{`${numberToHoursV(Number(minimumSubTotals.endTime)) ?? ""}`}</TableCell>
                      <TableCell className="w-1/12">{`AUD ${minimumSubTotals.minimumSubTotal || "-"}`}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center">
                      No minimum subtotal found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
        <div className="mt-10">
          <div className="text-muted-foreground flex cursor-pointer items-center gap-1 text-xl font-normal">
            <Ship className="border-icon-default text-icon-default mr-2 size-10 rounded-full border p-2" />
            Selectable Wharves
          </div>
          <div className="mt-5">
            <Table className={cn("w-full", className)}>
              <TableHeader className="bg-table-head-background-default">
                <TableRow>
                  <TableHead className="w-6/12 px-4">WHARF NAME</TableHead>
                  <TableHead className="w-2/12">COORDINATES</TableHead>
                  <TableHead className="w-2/12">PRICE</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!!vessel.wharf?.length ? (
                  wharfList.map((wharf: any, index: number) => (
                    <TableRow key={index}>
                      <TableCell className="w-4/12 px-4">{wharf.display_name}</TableCell>
                      <TableCell className="w-4/12">
                        {wharf.lat}, {wharf.lon}
                      </TableCell>
                      <TableCell className="w-2/12">{wharf.price ?? "-"}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow ignoreHover>
                    <TableCell colSpan={7} className="text-center">
                      No wharves selected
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
