import { PriceTypeLabel } from "@workspace/schemas/common-code";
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
import { DollarSign, User2 } from "lucide-react";

type Props = {
  vessel: Vessel;
} & React.ComponentProps<"div">;

export const ServiceDetail = ({ vessel, className, ...props }: Props) => {
  return (
    <div className={cn(className)} {...props}>
      <div className="mt-7">
        <div className="text-muted-foreground flex cursor-pointer items-center gap-1 text-xl font-normal">
          Service
        </div>
        <div className="text-muted-foreground flex cursor-pointer items-center gap-1 text-xl font-normal mt-10">
          <User2 className="border-icon-default text-icon-default mr-2 size-10 rounded-full border p-2" />
          Staff Rate Rule
        </div>
        <div className="mt-5">
          <Table className={cn("w-full", className)}>
            <TableHeader className="bg-table-head-background-default">
              <TableRow>
                <TableHead className="w-1/6">Type</TableHead>
                <TableHead className="w-1/12">Required?</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Additional Hour Rate</TableHead>
                <TableHead colSpan={2}>Requires staff when the no. of guests exceeds</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!!vessel.staffRateRules?.length ? (
                vessel.staffRateRules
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
                        <TableCell className="w-1/6 !border-r-1">
                          {requiresStaff.guestsExceed}
                        </TableCell>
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
        </div>
        <div className="mt-10">
          <div className="text-muted-foreground flex cursor-pointer items-center gap-1 text-xl font-normal">
            <DollarSign className="border-icon-default text-icon-default mr-2 size-10 rounded-full border p-2" />
            Additional Fees
          </div>
          <Table className={cn("w-full", className)}>
            <TableHeader className="bg-table-head-background-default">
              <TableRow>
                <TableHead className="w-1/6">Type</TableHead>
                <TableHead className="w-1/12">Required?</TableHead>
                <TableHead className="w-1/6">Price Type</TableHead>
                <TableHead>Price</TableHead>
                <TableHead className="w-2/6">Description</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!!vessel.additionalFees?.length ? (
                vessel.additionalFees?.map((item, index) => (
                  <TableRow key={`${item.type?.id}-${index}`}>
                    <TableCell>{item.type?.value}</TableCell>
                    <TableCell>{item.required ? "Yes" : "No"}</TableCell>
                    <TableCell>{PriceTypeLabel[item.priceType]}</TableCell>
                    <TableCell>{`AUD ${item.price}`}</TableCell>
                    <TableCell className="whitespace-pre-line">{item.description}</TableCell>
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
        </div>
      </div>
    </div>
  );
};
