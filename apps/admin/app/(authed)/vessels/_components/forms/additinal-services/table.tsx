"use client";

import { formatDayRanges, formatMonthRanges } from "@admin/app/utils/time";
import { AdditionalServiceForm } from "@admin/server/api/schemas/vessel/additional-service";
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

import { AdditionalServiceDialog } from "./dialog";

type AdditionalServiceTableProps = {
  additionalServices: AdditionalServiceForm[];
  onValueChange: (additionalService: AdditionalServiceForm[]) => void;
  className?: string;
  disabled?: boolean;
  readOnly?: boolean;
};

export const AdditionalServiceTable = ({
  additionalServices,
  className,
  disabled,
  onValueChange,
  readOnly,
}: AdditionalServiceTableProps) => {
  const removeAdditionalService = (index: number) => {
    additionalServices.splice(index, 1);
    onValueChange(additionalServices);
  };

  const updateAdditionalService = (index: number, data: AdditionalServiceForm) => {
    additionalServices[index] = data;
    onValueChange(additionalServices);
  };

  return (
    <Table className={cn("w-full", className)}>
      <TableHeader className="bg-table-head-background-default">
        <TableRow>
          <TableHead>EXTRAS</TableHead>
          <TableHead>DAY</TableHead>
          <TableHead>MONTH</TableHead>
          <TableHead className="w-25">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {!!additionalServices?.length ? (
          additionalServices?.map((item, index) => (
            <TableRow key={`additional-service-${index}`}>
              <TableCell>{item?.extra?.extra_name ?? "-"}</TableCell>
              <TableCell>{formatDayRanges(item.days.split(",") || [])}</TableCell>
              <TableCell>{formatMonthRanges(item.months.split(",") || [])}</TableCell>
              <TableCell>
                {!readOnly && (
                  <div className="flex items-center gap-2">
                    <AdditionalServiceDialog
                      defaultValues={item}
                      onValueChange={(value) => {
                        updateAdditionalService(index, value);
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
                      onClick={() => removeAdditionalService(index)}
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
              No additional services found
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
};
