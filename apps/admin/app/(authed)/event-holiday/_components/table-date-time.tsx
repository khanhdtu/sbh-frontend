import { Button } from "@workspace/ui/components/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { format } from "date-fns";
import { SquarePenIcon, Trash2 } from "lucide-react";
import { useState } from "react";

import { DeleteDateTimeDialog } from "./dialog";

type DateTimeItem = {
  startDate: Date | string;
  endDate: Date | string;
};

type Props = {
  datetimes: DateTimeItem[];
  onEdit: (index: number) => void;
  onDelete: (index: number) => void;
  readOnly?: boolean;
};

export function DateTimeTable({ datetimes, onEdit, onDelete, readOnly }: Props) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemEdit, setItemEdit] = useState<DateTimeItem>();
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);

  return (
    <>
      <DeleteDateTimeDialog
        dateTime={itemEdit}
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onDelete={() => {
          if (deleteIndex !== null) onDelete(deleteIndex);
          setDeleteIndex(null);
        }}
      />
      <div className="max-h-[200px] overflow-y-auto">
        <Table>
          <TableHeader className="bg-off-white sticky top-0 z-10 uppercase">
            <TableRow ignoreHover>
              <TableHead className="group px-4 py-6">Start Date</TableHead>
              <TableHead className="group px-4 py-6">End Date</TableHead>
              <TableHead className="group px-4 py-6">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {datetimes.map((item, index) => {
              const formattedStart = item.startDate
                ? format(new Date(item.startDate), "MMM dd yyyy")
                : "-";
              const formattedEnd = item.endDate
                ? format(new Date(item.endDate), "MMM dd yyyy")
                : "-";

              return (
                <TableRow key={index}>
                  <TableCell>{formattedStart}</TableCell>
                  <TableCell>{formattedEnd}</TableCell>
                  <TableCell>
                    {!readOnly && (
                      <div className="flex items-center gap-4">
                        {/* button delete */}
                        <Button
                          type="button"
                          variant="table"
                          size="table"
                          onClick={() => {
                            setItemEdit(item);
                            setDeleteIndex(index);
                            setDeleteDialogOpen(true);
                          }}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                        {/* button edit */}
                        <Button
                          type="button"
                          variant="table"
                          size="table"
                          onClick={() => {
                            onEdit(index);
                          }}
                        >
                          <SquarePenIcon className="size-4" />
                        </Button>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
