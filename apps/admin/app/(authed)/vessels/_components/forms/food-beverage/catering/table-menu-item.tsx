import { FoodAndBeverage } from "@workspace/schemas/vessel/food-and-beverage";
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

type Props = {
  menuItems: FoodAndBeverage["cateringMenus"];
  onEdit: (open: boolean) => void;
  onDelete: (index: number) => void;
  readOnly: boolean;
};
export function MenuItemCateringTable({ menuItems, onEdit, onDelete, readOnly }: Props) {
  return (
    <>
      <div className="max-h-[200px] overflow-y-auto">
        <Table>
          <TableHeader className="bg-off-white sticky top-0 z-10 uppercase">
            <TableRow ignoreHover>
              <TableHead className="group px-4 py-6">Name</TableHead>
              <TableHead className="group px-4 py-6 w-24">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {menuItems.map((item, index) => (
              <TableRow key={index}>
                <TableCell>{item.cateringMenu.menuName}</TableCell>
                <TableCell>
                  {!readOnly && (
                    <div className="flex items-center gap-4">
                      <Button
                        type="button"
                        variant="table"
                        size="table"
                        onClick={() => onEdit(true)}
                      >
                        <SquarePenIcon className="size-4" />
                      </Button>
                      {/* button delete */}
                      <Button
                        type="button"
                        variant="table"
                        size="table"
                        onClick={() => {
                          onDelete(index);
                        }}
                      >
                        <Trash2 className="size-4" />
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
