"use client";

import { AdditionalFeeForm } from "@admin/server/api/schemas/vessel/additional-fee";
import { StaffRateRuleForm } from "@admin/server/api/schemas/vessel/staff-rate-rule";
import { PriceTypeLabel } from "@workspace/schemas/common-code";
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

import { AdditionalFeeDialog, StaffRuleDialog } from "./dialog";

type StaffRuleTableProps = {
  staffRules: StaffRateRuleForm[];
  onValueChange: (staffRule: StaffRateRuleForm[]) => void;
  className?: string;
  disabled?: boolean;
  readOnly?: boolean;
};

export const StaffRuleTable = ({
  staffRules,
  onValueChange,
  className,
  disabled,
  readOnly,
}: StaffRuleTableProps) => {
  const onRemove = (index: number) => {
    staffRules.splice(index, 1);
    onValueChange(staffRules);
  };

  const onUpdate = (index: number, data: StaffRateRuleForm) => {
    staffRules[index] = data;
    onValueChange(staffRules);
  };

  return (
    <Table className={cn("w-full", className)}>
      <TableHeader className="bg-table-head-background-default">
        <TableRow>
          <TableHead className="w-1/6">Type</TableHead>
          <TableHead className="w-1/12">Required?</TableHead>
          <TableHead>Price</TableHead>
          <TableHead>Additional Hour Rate</TableHead>
          <TableHead colSpan={2}>Requires staff when the no. of guests exceeds</TableHead>
          <TableHead className="w-25">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {!!staffRules?.length ? (
          staffRules
            .map((rule, ruleIndex) => {
              const length = rule.requiresStaffs.length;
              return rule.requiresStaffs.map((requiresStaff, staffIndex) => (
                <TableRow key={`requires-staff-${ruleIndex}-${staffIndex}`} ignoreHover>
                  {staffIndex === 0 && (
                    <>
                      <TableCell rowSpan={length}>{rule.type?.name}</TableCell>
                      <TableCell rowSpan={length}>{rule.required ? "Yes" : "No"}</TableCell>
                      <TableCell
                        rowSpan={length}
                      >{`AUD ${rule.price} per ${rule.time} hours`}</TableCell>
                      <TableCell
                        rowSpan={length}
                      >{`AUD ${rule.additionalHourRate}/ hour`}</TableCell>
                    </>
                  )}
                  <TableCell className="w-1/6">
                    {`${requiresStaff.requiresStaff} ${requiresStaff.requiresStaff > 1 ? "Staffs" : "Staff"}`}
                  </TableCell>
                  <TableCell className="w-1/6 !border-r-1">{requiresStaff.guestsExceed}</TableCell>
                  {staffIndex === 0 && (
                    <TableCell rowSpan={rule.requiresStaffs.length}>
                      {!readOnly && (
                        <div className="flex items-center gap-2">
                          <StaffRuleDialog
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
                  )}
                </TableRow>
              ));
            })
            .flat()
        ) : (
          <TableRow ignoreHover>
            <TableCell colSpan={7} className="text-center">
              No staff rules found
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
};

type AdditionalFeeTableProps = {
  additionalFees: AdditionalFeeForm[];
  onValueChange: (additionalFee: AdditionalFeeForm[]) => void;
  className?: string;
  disabled?: boolean;
  readOnly?: boolean;
};

export const AdditionalFeeTable = ({
  additionalFees,
  className,
  disabled,
  onValueChange,
  readOnly,
}: AdditionalFeeTableProps) => {
  const removeFee = (index: number) => {
    additionalFees.splice(index, 1);
    onValueChange(additionalFees);
  };

  const updateFee = (index: number, data: AdditionalFeeForm) => {
    additionalFees[index] = data;
    onValueChange(additionalFees);
  };

  return (
    <Table className={cn("w-full", className)}>
      <TableHeader className="bg-table-head-background-default">
        <TableRow>
          <TableHead className="w-1/6">Type</TableHead>
          <TableHead className="w-1/12">Required?</TableHead>
          <TableHead className="w-1/6">Price Type</TableHead>
          <TableHead>Price</TableHead>
          <TableHead className="w-2/6">Description</TableHead>
          <TableHead className="w-25">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {!!additionalFees?.length ? (
          additionalFees?.map((item, index) => (
            <TableRow key={`${item.type?.id}-${index}`}>
              <TableCell>{item.type?.value}</TableCell>
              <TableCell>{item.required ? "Yes" : "No"}</TableCell>
              <TableCell>{PriceTypeLabel[item.priceType]}</TableCell>
              <TableCell>{`AUD ${item.price}`}</TableCell>
              <TableCell className="whitespace-pre-line">{item.description}</TableCell>
              <TableCell>
                {!readOnly && (
                  <div className="flex items-center gap-2">
                    <AdditionalFeeDialog
                      defaultValues={item}
                      onValueChange={(value) => {
                        updateFee(index, value);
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
                      onClick={() => removeFee(index)}
                      type="button"
                      disabled={disabled}
                    >
                      <Trash2Icon className="h-6 w-6" />
                    </Button>
                  </div>
                )}
              </TableCell>
            </TableRow>
          ))
        ) : (
          <TableRow ignoreHover>
            <TableCell colSpan={6} className="text-center">
              No additional fees found
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
};
