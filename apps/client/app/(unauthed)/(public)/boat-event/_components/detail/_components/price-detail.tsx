import { formatDayRanges, formatMonthRanges } from "@client/app/utils/time";
import { WharfForm } from "@client/server/api/schemas/vessel/wharf";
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
import { Ship } from "lucide-react";

import { ServiceDetail } from "./service-detail";

type Props = {
  vessel: Vessel;
} & React.ComponentProps<"div">;

export const PriceDetail = ({ vessel, className, ...props }: Props) => {
  function normalizeWharfListFromApi(wharfList: any[]): WharfForm[] {
    return wharfList.map((item) => ({
      displayName: item.wharf?.displayName,
      lat: item.wharf?.lat,
      lon: item.wharf?.lon,
      price: item.price ?? 0,
      display_name: item.wharf?.displayName ?? item.display_name,
    }));
  }

  let lastEventId: number | null = null;
  let lastFabSurchargeRuleId: number | null = null;

  const wharfList = normalizeWharfListFromApi(vessel.wharf || []);
  return (
    <div className={cn(className)} {...props}>
      <div className="ml-5">
        <div className="">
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
                  wharfList.map((wharf: WharfForm, index: number) => (
                    <TableRow key={index}>
                      <TableCell className="w-4/12 px-4">{wharf.displayName}</TableCell>
                      <TableCell className="w-4/12">
                        {wharf.lat}, {wharf.lon}
                      </TableCell>
                      <TableCell className="w-2/12">{wharf.price ?? 0}</TableCell>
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

        <ServiceDetail vessel={vessel} />

        <div className="mt-10">
          <div className="text-muted-foreground flex cursor-pointer items-center gap-1 text-xl font-normal">
            <Ship className="border-icon-default text-icon-default mr-2 size-10 rounded-full border p-2" />
            Public Holiday / Event Surcharge
          </div>
          <div className="mt-5">
            <Table className={cn("w-full", className)}>
              <TableHeader className="bg-table-head-background-default">
                <TableRow>
                  <TableHead className="w-1/6">Event/PH</TableHead>
                  <TableHead className="w-1/6">Service</TableHead>
                  <TableHead className="w-1/6">Required?</TableHead>
                  <TableHead className="w-1/6">Surcharge Model</TableHead>
                  <TableHead className="w-1/6">Amount</TableHead>
                  <TableHead className="w-1/6">Min & Max Hours</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!!vessel.serviceRules?.length ? (
                  vessel.serviceRules.map((rule, ruleIndex) => {
                    const eventId = rule.event?.id;
                    const isFirst = eventId !== lastEventId;
                    const rowSpan = isFirst
                      ? vessel.serviceRules?.filter((r) => r.event?.id === eventId).length
                      : 0;
                    if (isFirst) lastEventId = eventId ?? null;

                    return (
                      <TableRow key={`service-rule-${ruleIndex}`} ignoreHover>
                        {isFirst && (
                          <TableCell rowSpan={rowSpan}>{rule.event?.name ?? "-"}</TableCell>
                        )}
                        <TableCell>{rule.service?.name ?? "-"}</TableCell>
                        <TableCell>{rule.required ? "Yes" : "No"}</TableCell>
                        <TableCell>{rule.surchargeModel?.value ?? "-"}</TableCell>
                        <TableCell>
                          {rule.amountInNumber || "N/A"}{" "}
                          {rule.amountInNumber &&
                          rule.surchargeModel?.value === "Percentage Surcharge"
                            ? "%"
                            : ""}
                          {rule.amountInNumber && rule.surchargeModel?.value === "New Flat Rate"
                            ? "AUD"
                            : ""}
                        </TableCell>
                        <TableCell>
                          {rule.minHour || "N/A"} - {rule.maxHour || "N/A"}
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow ignoreHover>
                    <TableCell colSpan={7} className="text-center">
                      No vessel service rules found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        <div className="mt-10">
          <div className="mt-10">
            <div className="text-muted-foreground flex cursor-pointer items-center gap-1 text-xl font-normal">
              <Ship className="border-icon-default text-icon-default mr-2 size-10 rounded-full border p-2" />
              F&B Surcharge Rule(s)
            </div>
            <div className="mt-5">
              <Table className={cn("w-full", className)}>
                <TableHeader className="bg-table-head-background-default">
                  <TableRow>
                    <TableHead className="w-1/5">EVENT/PH</TableHead>
                    <TableHead className="w-1/5">SERVICE</TableHead>
                    <TableHead className="w-1/5">Allowed?</TableHead>
                    <TableHead className="w-1/5">SURCHARGE MODEL</TableHead>
                    <TableHead className="w-1/5">AMOUNT</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!!vessel.fabSurchargeRules?.length ? (
                    vessel.fabSurchargeRules.map((rule, ruleIndex) => {
                      const eventId = rule.event?.id;
                      const isFirst = eventId !== lastFabSurchargeRuleId;
                      const rowSpan = isFirst
                        ? vessel.fabSurchargeRules?.filter((r) => r.event?.id === eventId).length
                        : 0;
                      if (isFirst) lastFabSurchargeRuleId = eventId ?? null;

                      return (
                        <TableRow key={`service-rule-${ruleIndex}`} ignoreHover>
                          {isFirst && (
                            <TableCell rowSpan={rowSpan}>{rule.event?.value ?? "-"}</TableCell>
                          )}
                          <TableCell>{rule.service?.value ?? "-"}</TableCell>
                          <TableCell>{rule.allowed ? "Yes" : "No"}</TableCell>
                          <TableCell>{rule.surchargeModel?.value ?? "-"}</TableCell>
                          <TableCell>
                            {rule.amount || "N/A"}{" "}
                            {rule.amount && rule.surchargeModel?.value === "Percentage Surcharge"
                              ? "%"
                              : ""}
                            {rule.amount && rule.surchargeModel?.value === "New Flat Rate"
                              ? "AUD"
                              : ""}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  ) : (
                    <TableRow ignoreHover>
                      <TableCell colSpan={5} className="text-center">
                        No F&B surcharge rules found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
