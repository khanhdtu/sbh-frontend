import { CreateMenuItem, UpdateMenuItem } from "@admin/server/api/schemas/menu-item";
import { Button } from "@workspace/ui/components/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { SquarePenIcon, Trash2 } from "lucide-react";
import { useState } from "react";

import { DeleteCateringMenuDialog } from "./dialog";

type Props = {
  menuItems: CreateMenuItem[];
  onEdit: (idOrIndex: string | number) => void;
  onDelete: (idOrIndex: string | number) => void;
};

export function MenuItemTable({ menuItems, onEdit, onDelete }: Props) {
  const [deleteMenuItem, setDeleteMenuItem] = useState(false);
  const [itemEdit, setItemEdit] = useState<UpdateMenuItem>();

  return (
    <>
      <DeleteCateringMenuDialog
        menuItem={itemEdit}
        open={deleteMenuItem}
        onOpenChange={setDeleteMenuItem}
        onDelete={onDelete}
      />
      <div className="max-h-[200px] overflow-y-auto">
        <Table>
          <TableHeader className="bg-off-white sticky top-0 z-10 uppercase">
            <TableRow ignoreHover>
              <TableHead className="group px-4 py-6">Name</TableHead>
              <TableHead className="group px-4 py-6">Description</TableHead>
              <TableHead className="group px-4 py-6">PrIce per person per hour (AUD)</TableHead>
              <TableHead className="group px-4 py-6">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {menuItems.map((item, index) => (
              <TableRow key={index}>
                <TableCell>{item.itemName}</TableCell>
                <TableCell className="whitespace-pre-line">{item.description}</TableCell>
                <TableCell>AUD {item.pricePerPersonPerHour}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-4">
                    {/* button delete */}
                    <Button
                      type="button"
                      variant="table"
                      size="table"
                      onClick={() => {
                        setItemEdit(item);
                        setDeleteMenuItem(true);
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
                        onEdit(item.documentId || "");
                      }}
                    >
                      <SquarePenIcon className="size-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
