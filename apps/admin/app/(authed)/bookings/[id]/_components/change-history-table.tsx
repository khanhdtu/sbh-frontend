"use client";

import { api } from "@admin/trpc/react";
import { ChangeHistoryActionMap } from "@workspace/schemas/change-history";
import { Button } from "@workspace/ui/components/button";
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
import { Textarea } from "@workspace/ui/components/textarea";
import { Check, Edit, History, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface ChangeHistoryTableProps {
  changeHistories: any[];
}

export function ChangeHistoryTable({ changeHistories }: ChangeHistoryTableProps) {
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editRemarks, setEditRemarks] = useState<string>("");
  const utils = api.useUtils();

  const updateChangeHistoryMutation = api.changeHistory.update.useMutation({
    onSuccess: () => {
      toast.success("Remarks updated successfully!");
      utils.booking.getById.invalidate();
      setEditingIndex(null);
      setEditRemarks("");
    },
    onError: (error: any) => {
      toast.error("Failed to update remarks");
      console.error("Update remarks failed:", error);
    },
  });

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

  const handleEditRemarks = (index: number, currentRemarks: string) => {
    setEditingIndex(index);
    setEditRemarks(currentRemarks || "");
  };

  const handleSaveRemarks = () => {
    if (editingIndex === null) return;

    // Create updated change history with new remarks
    // Call API to update booking with new change history
    updateChangeHistoryMutation.mutate({
      documentId: changeHistories[editingIndex].documentId,
      remarks: editRemarks,
    });
  };

  const handleCancelEdit = () => {
    setEditingIndex(null);
    setEditRemarks("");
  };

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
                  {editingIndex === index ? (
                    <div className="space-y-2">
                      <Textarea
                        value={editRemarks}
                        onChange={(e) => setEditRemarks(e.target.value)}
                        placeholder="Enter remarks..."
                        className="min-h-[80px] resize-none"
                      />
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleCancelEdit}
                          className="gap-1"
                        >
                          <X className="size-4" />
                          Cancel
                        </Button>
                        <Button
                          variant="default"
                          size="sm"
                          onClick={handleSaveRemarks}
                          className="gap-1"
                          disabled={updateChangeHistoryMutation.isPending}
                        >
                          <Check className="size-4" />
                          {updateChangeHistoryMutation.isPending ? "Saving..." : "Save"}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <Text
                        value={entry.remarks || "No remarks"}
                        className="text-sm text-gray-600"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditRemarks(index, entry.remarks || "")}
                        className="gap-1"
                      >
                        <Edit className="size-4" />
                      </Button>
                    </div>
                  )}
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
