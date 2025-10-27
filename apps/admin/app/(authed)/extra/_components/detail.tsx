import { Extra, PRICE_MODEL } from "@workspace/schemas/extra";
import { Detail } from "@workspace/ui/components/detail";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { cn } from "@workspace/ui/lib/utils";
import { Ship } from "lucide-react";

type Props = {
  extra: Extra;
} & React.ComponentProps<"div">;

export const ExtraDetail = ({ extra, className, ...props }: Props) => {
  let lastExtraSurchargeRuleId: number | null = null;
  return (
    <div className={cn(className)} {...props}>
      <div className="grid-form">
        <Detail label="Name" value={extra.extra_name} />
        <Detail label="" value="" />
        <Detail
          label="Price Model"
          value={PRICE_MODEL.find((model) => model.key === extra.price_model)?.value ?? ""}
        />
        <Detail label="" value="" />
        <Detail label="Price (AUD)" value={`AUD ${extra.price}`} />
        <Detail label="" value="" />
        {extra.providers.length > 0 && <Detail label="Provider Information" value="" />}
      </div>
      <div className="mt-10">
        <div className="text-muted-foreground flex cursor-pointer items-center gap-1 text-xl font-normal">
          <Ship className="border-icon-default text-icon-default mr-2 size-10 rounded-full border p-2" />
          Surcharge Rule(s)
        </div>
        <div className="mt-5">
          <Table className={cn("w-full", className)}>
            <TableHeader className="bg-table-head-background-default">
              <TableRow>
                <TableHead className="w-1/6">Event/PH</TableHead>
                <TableHead className="w-1/6">Surcharge Model</TableHead>
                <TableHead className="w-1/6">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!!extra.extraSurchargeRules?.length ? (
                extra.extraSurchargeRules.map((rule, ruleIndex) => {
                  const eventId = rule.event?.id;
                  const isFirst = eventId !== lastExtraSurchargeRuleId;
                  const rowSpan = isFirst
                    ? extra.extraSurchargeRules?.filter((r) => r.event?.id === eventId).length
                    : 0;
                  if (isFirst) lastExtraSurchargeRuleId = eventId ?? null;

                  return (
                    <TableRow key={`service-rule-${ruleIndex}`} ignoreHover>
                      {isFirst && (
                        <TableCell rowSpan={rowSpan}>{rule.event?.name ?? "-"}</TableCell>
                      )}
                      <TableCell>{rule.surchargeModel?.value ?? "-"}</TableCell>
                      <TableCell>
                        {rule.amount || "N/A"}{" "}
                        {rule.amount && rule.surchargeModel?.value === "Percentage Surcharge"
                          ? "%"
                          : ""}
                        {rule.amount && rule.surchargeModel?.value === "New Flat Rate" ? "AUD" : ""}
                      </TableCell>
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
      <div className="mt-10">
        {extra.providers.length > 0 && (
          <div>
            {extra.providers.map((provider, index) => (
              <div
                key={index}
                className="grid-form mt-5 rounded-xl bg-[var(--input-border-default)] p-6"
              >
                <Detail label="Provider Name" value={provider.username} />
                <Detail label="" value="" />
                <Detail label="Provider Contact No." value={provider.phone} />
                <Detail label="Provider Email" value={provider.email} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
