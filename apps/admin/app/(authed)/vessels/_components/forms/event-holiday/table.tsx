"use client";

import { AdditionalFeesSurchargeRuleForm } from "@admin/server/api/schemas/vessel/additional-fees-surcharge-rule";
import { FabSurchargeRuleForm } from "@admin/server/api/schemas/vessel/fab-surcharge-rule";
import { ServiceRuleForm } from "@admin/server/api/schemas/vessel/service-rule";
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

import {
  AdditionalFeesSurchargeRuleDialog,
  FabSurchargeRuleDialog,
  ServiceRuleDialog,
} from "./dialog";

type ServiceRuleTableProps = {
  serviceRules: ServiceRuleForm[];
  onValueChange: (serviceRules: ServiceRuleForm[]) => void;
  className?: string;
  disabled?: boolean;
  readOnly?: boolean;
};

export const ServiceRuleTable = ({
  serviceRules,
  onValueChange,
  className,
  disabled,
  readOnly,
}: ServiceRuleTableProps) => {
  const onRemove = (index: number) => {
    const updatedRules = serviceRules.filter((_, i) => i !== index);
    onValueChange(updatedRules);
  };

  const onUpdate = (index: number, data: ServiceRuleForm) => {
    const updatedRules = [...serviceRules];
    updatedRules[index] = data;
    onValueChange(updatedRules);
  };

  let lastEventId: number | null = null;

  return (
    <Table className={cn("w-full", className)}>
      <TableHeader className="bg-table-head-background-default">
        <TableRow>
          <TableHead className="w-2/11">Event/PH</TableHead>
          <TableHead className="w-1/6">Service</TableHead>
          <TableHead className="w-1/6">Required?</TableHead>
          <TableHead className="w-1/6">Surcharge Model</TableHead>
          <TableHead className="w-1/6">Amount</TableHead>
          <TableHead className="w-1/6">Min & Max Hours</TableHead>
          <TableHead className="w-1/6">Min & Max Guests</TableHead>
          {/* <TableHead className="w-1/6">Age Range</TableHead> */}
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
                <TableCell>{rule.service?.name ?? "-"}</TableCell>
                <TableCell>{rule.required ? "Yes" : "No"}</TableCell>
                <TableCell>{rule.surchargeModel?.value ?? "-"}</TableCell>
                <TableCell>
                  {rule.amountInNumber || "N/A"}{" "}
                  {rule.amountInNumber && rule.surchargeModel?.value === "Percentage Surcharge"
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
                {/* <TableCell>
                  {rule.minAge || "No min age specified"} - {rule.maxAge || "No max age specified"}
                </TableCell> */}
                <TableCell>
                  {!readOnly && (
                    <div className="flex items-center gap-2">
                      <ServiceRuleDialog
                        defaultValues={{
                          ...rule,
                          minHour: rule.minHour ?? null,
                          maxHour: rule.maxHour ?? null,
                        }}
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
            <TableCell colSpan={7} className="text-center">
              No vessel service rules found
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
};

type FabSurchargeRuleTableProps = {
  serviceRules: FabSurchargeRuleForm[];
  onValueChange: (serviceRules: FabSurchargeRuleForm[]) => void;
  className?: string;
  disabled?: boolean;
  readOnly?: boolean;
};

export const FabSurchargeRuleTable = ({
  serviceRules,
  onValueChange,
  className,
  disabled,
  readOnly,
}: FabSurchargeRuleTableProps) => {
  const onRemove = (index: number) => {
    const updatedRules = serviceRules.filter((_, i) => i !== index);
    onValueChange(updatedRules);
  };

  const onUpdate = (index: number, data: FabSurchargeRuleForm) => {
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
          <TableHead className="w-1/6">Service</TableHead>
          <TableHead className="w-1/6">Allowed?</TableHead>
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
                <TableCell>{rule.service?.value ?? "-"}</TableCell>
                <TableCell>{rule.allowed ? "Yes" : "No"}</TableCell>
                <TableCell>{rule.surchargeModel?.value ?? "-"}</TableCell>
                <TableCell>
                  {rule.amount || "N/A"}{" "}
                  {rule.amount && rule.surchargeModel?.value === "Percentage Surcharge" ? "%" : ""}
                  {rule.amount && rule.surchargeModel?.value === "New Flat Rate" ? "AUD" : ""}
                </TableCell>
                <TableCell>
                  {!readOnly && (
                    <div className="flex items-center gap-2">
                      <FabSurchargeRuleDialog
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
              No F&B surcharge rules found
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
};

type AdditionalFeesSurchargeRuleTableProps = {
  serviceRules: AdditionalFeesSurchargeRuleForm[];
  onValueChange: (serviceRules: AdditionalFeesSurchargeRuleForm[]) => void;
  className?: string;
  disabled?: boolean;
  readOnly?: boolean;
};

export const AdditionalFeesSurchargeRuleTable = ({
  serviceRules,
  onValueChange,
  className,
  disabled,
  readOnly,
}: AdditionalFeesSurchargeRuleTableProps) => {
  const onRemove = (index: number) => {
    const updatedRules = serviceRules.filter((_, i) => i !== index);
    onValueChange(updatedRules);
  };

  const onUpdate = (index: number, data: AdditionalFeesSurchargeRuleForm) => {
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
          <TableHead className="w-1/6">Service</TableHead>
          <TableHead className="w-1/6">Allowed?</TableHead>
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
                <TableCell>{rule.service?.value ?? "-"}</TableCell>
                <TableCell>{rule.allowed ? "Yes" : "No"}</TableCell>
                <TableCell>{rule.surchargeModel?.value ?? "-"}</TableCell>
                <TableCell>
                  {rule.amount || "N/A"}{" "}
                  {rule.amount && rule.surchargeModel?.value === "Percentage Surcharge" ? "%" : ""}
                  {rule.amount && rule.surchargeModel?.value === "New Flat Rate" ? "AUD" : ""}
                </TableCell>
                <TableCell>
                  {!readOnly && (
                    <div className="flex items-center gap-2">
                      <AdditionalFeesSurchargeRuleDialog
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
              No additional fee surcharge rules found
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
};
