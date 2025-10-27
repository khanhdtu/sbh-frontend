"use client";

import { ChangeHistoryActionMap } from "@workspace/schemas/change-history";
import { Column } from "@workspace/ui/components/flex";
import { IconHeading } from "@workspace/ui/components/icon-heading";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { Text } from "@workspace/ui/components/text";
import { History } from "lucide-react";

interface ChangeHistoryTableProps {
  changeHistories: any[];
}

export function ChangeHistoryTable({ changeHistories }: ChangeHistoryTableProps) {
  function formatReadableDateTime(isoString: string, useUTC = false) {
    const d = new Date(isoString);

    const pad = (n: number) => String(n).padStart(2, "0");

    const day = pad(useUTC ? d.getUTCDate() : d.getDate());
    const month = pad((useUTC ? d.getUTCMonth() : d.getMonth()) + 1);
    const year = useUTC ? d.getUTCFullYear() : d.getFullYear();

    let hours = useUTC ? d.getUTCHours() : d.getHours();
    const minutes = pad(useUTC ? d.getUTCMinutes() : d.getMinutes());

    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12; // convert to 12-hour format
    const formattedTime = `${pad(hours)}:${minutes} ${ampm}`;

    return `${month}/${day}/${year} - ${formattedTime}`;
  }

  return (
    <Column className="gap-4 rounded-xl border-table-divider">
      <IconHeading icon={<History className="size-5 text-neutral-gray" />} text="Change History" />
      <Table>
        <TableHeader className="bg-off-white uppercase">
          <TableRow>
            <TableHead className="w-[400px]">Action</TableHead>
            <TableHead className="w-[216px]">Time</TableHead>
            <TableHead className="w-[216px]">Changed By</TableHead>
            <TableHead className="w-[400px]">Remarks</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {changeHistories.length ? (
            changeHistories.map((entry, index) => (
              <TableRow key={`change-history-${index}`}>
                <TableCell>
                  <Text
                    value={
                      ChangeHistoryActionMap[entry.action as keyof typeof ChangeHistoryActionMap] ||
                      entry.action
                    }
                    className="font-medium"
                  />
                </TableCell>
                <TableCell>
                  <Text
                    value={formatReadableDateTime(entry.createdAt.toString())}
                    className="text-sm"
                  />
                </TableCell>
                <TableCell>
                  <Text
                    value={entry.changedBy?.name || `User ${entry.changedBy?.id}`}
                    className="text-sm"
                  />
                </TableCell>
                <TableCell>
                  <Text value={entry.remarks || "No remarks"} className="text-sm text-gray-600" />
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={4} className="text-center">
                <Text value="No change history available" className="text-sm italic" />
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </Column>
  );
}
