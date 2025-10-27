"use client";

import { ExtraEventSurchargeRuleForm } from "@admin/server/api/schemas/extra/extra-surcharge-rule";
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

import { ExtraSurchargeRuleDialog } from "./dialog";

type ExtraSurchargeRuleTableProps = {
  serviceRules: ExtraEventSurchargeRuleForm[];
  onValueChange: (serviceRules: ExtraEventSurchargeRuleForm[]) => void;
  className?: string;
  disabled?: boolean;
  readOnly?: boolean;
};

export const ExtraSurchargeRuleTable = ({
  serviceRules,
  onValueChange,
  className,
  disabled,
  readOnly,
}: ExtraSurchargeRuleTableProps) => {
  const onRemove = (index: number) => {
    const updatedRules = serviceRules.filter((_, i) => i !== index);
    onValueChange(updatedRules);
  };

  const onUpdate = (index: number, data: ExtraEventSurchargeRuleForm) => {
    const updatedRules = [...serviceRules];
    updatedRules[index] = data;
    onValueChange(updatedRules);
  };

  let lastEventId: number | null = null;

  return (
    <Table className={cn("w-full", className)}>
      <TableHeader className="bg-table-head-background-default">
        <TableRow>
          <TableHead className="w-1/6">Event/PH</TableHead>
          <TableHead className="w-1/6">Surcharge Model</TableHead>
          <TableHead className="w-1/6">Amount</TableHead>
          <TableHead className="w-25">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {!!serviceRules?.length ? (
          serviceRules.map((rule, ruleIndex) => {
            const eventId = rule.event?.id;
            const isFirst = eventId !== lastEventId;
            const rowSpan = isFirst
              ? serviceRules.filter((r) => r.event?.id === eventId).length
              : 0;
            if (isFirst) lastEventId = eventId ?? null;

            return (
              <TableRow key={`service-rule-${ruleIndex}`} ignoreHover>
                {isFirst && <TableCell rowSpan={rowSpan}>{rule.event?.name ?? "-"}</TableCell>}
                <TableCell>{rule.surchargeModel?.value ?? "-"}</TableCell>
                <TableCell>
                  {rule.amount || "N/A"}{" "}
                  {rule.amount && rule.surchargeModel?.value === "Percentage Surcharge" ? "%" : ""}
                  {rule.amount && rule.surchargeModel?.value === "New Flat Rate" ? "AUD" : ""}
                </TableCell>
                <TableCell>
                  {!readOnly && (
                    <div className="flex items-center gap-2">
                      <ExtraSurchargeRuleDialog
                        defaultValues={rule}
                        onValueChange={(value) => onUpdate(ruleIndex, value)}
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
                        disabled={disabled}
                        onClick={() => onRemove(ruleIndex)}
                      >
                        <Trash2Icon className="h-6 w-6" />
                      </Button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            );
          })
        ) : (
          <TableRow ignoreHover>
            <TableCell colSpan={6} className="text-center">
              No extra surcharge rules found
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
};
