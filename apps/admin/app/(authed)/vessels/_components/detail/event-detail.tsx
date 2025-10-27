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

type Props = {
  vessel: Vessel;
} & React.ComponentProps<"div">;

export const EventDetail = ({ vessel, className, ...props }: Props) => {
  let lastEventId: number | null = null;
  let lastFabSurchargeRuleId: number | null = null;
  let lastExtraSurchargeRuleId: number | null = null;

  return (
    <div className={cn(className)} {...props}>
      <div className="mt-10">
        <div className="text-muted-foreground flex cursor-pointer items-center gap-1 text-xl font-normal">
          <Ship className="border-icon-default text-icon-default mr-2 size-10 rounded-full border p-2" />
          Vessel Services Rule(s)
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
                <TableHead className="w-1/6">Min & Max Guests</TableHead>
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
                      <TableCell>
                        {rule.minGuest || "N/A"} - {rule.maxGuest || "N/A"}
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
                          <TableCell rowSpan={rowSpan}>{rule.event?.name ?? "-"}</TableCell>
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

        <div className="mt-10">
          <div className="text-muted-foreground flex cursor-pointer items-center gap-1 text-xl font-normal">
            <Ship className="border-icon-default text-icon-default mr-2 size-10 rounded-full border p-2" />
            Additional Fee Surcharge Rule(s)
          </div>
          <div className="mt-5">
            <Table className={cn("w-full", className)}>
              <TableHeader className="bg-table-head-background-default">
                <TableRow>
                  <TableHead className="w-1/6">Event/PH</TableHead>
                  <TableHead className="w-1/6">Service</TableHead>
                  <TableHead className="w-1/6">Allowed?</TableHead>
                  <TableHead className="w-1/6">Surcharge Model</TableHead>
                  <TableHead className="w-1/6">Amount</TableHead>
                  {/* <TableHead className="w-1/6">Minimum Hours</TableHead> */}
                </TableRow>
              </TableHeader>
              <TableBody>
                {!!vessel.additionalFeesSurchargeRules?.length ? (
                  vessel.additionalFeesSurchargeRules.map((rule, ruleIndex) => {
                    const eventId = rule.event?.id;
                    const isFirst = eventId !== lastExtraSurchargeRuleId;
                    const rowSpan = isFirst
                      ? vessel.additionalFeesSurchargeRules?.filter((r) => r.event?.id === eventId)
                          .length
                      : 0;
                    if (isFirst) lastExtraSurchargeRuleId = eventId ?? null;

                    return (
                      <TableRow key={`service-rule-${ruleIndex}`} ignoreHover>
                        {isFirst && (
                          <TableCell rowSpan={rowSpan}>{rule.event?.name ?? "-"}</TableCell>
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
                        {/* <TableCell>{rule.minHours || "N/A"}</TableCell> */}
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow ignoreHover>
                    <TableCell colSpan={7} className="text-center">
                      No extra surcharge rules found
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
