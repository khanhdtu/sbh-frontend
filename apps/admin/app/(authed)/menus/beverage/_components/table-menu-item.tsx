import { Beverage } from "@workspace/schemas/menu/beverage";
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

import { DeleteBeverageDialog } from "./dialog";

type Props = {
  menuItems: Beverage["menuItems"];
  onEdit: (index: number) => void;
  onDelete: (index: number) => void;
  readOnly?: boolean;
};

export function MenuItemTable({ menuItems, onEdit, onDelete, readOnly }: Props) {
  const [deleteMenuItem, setDeleteMenuItem] = useState(false);
  const [itemEdit, setItemEdit] = useState<Beverage["menuItems"][number]>();
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);

  return (
    <>
      <DeleteBeverageDialog
        menuItem={itemEdit}
        open={deleteMenuItem}
        onOpenChange={setDeleteMenuItem}
        onDelete={() => {
          if (deleteIndex !== null) onDelete(deleteIndex);
          setDeleteIndex(null);
        }}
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
                <TableCell>{item.name}</TableCell>
                <TableCell className="whitespace-pre-line">{item.description}</TableCell>
                <TableCell>AUD {item.price}</TableCell>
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
                          onEdit(index);
                        }}
                      >
                        <SquarePenIcon className="size-4" />
                      </Button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
