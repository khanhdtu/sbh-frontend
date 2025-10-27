import { formatDayRanges, formatMonthRanges } from "@admin/app/utils/time";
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
  BeveragePrice: FoodAndBeverage["beverageAvailability"];
  onEdit: (index: number) => void;
  onDelete: (index: number) => void;
  readOnly: boolean;
};

export function BeveragePriceTable({ BeveragePrice, onEdit, onDelete, readOnly }: Props) {
  const formatPriceType = (value: string) => {
    switch (value) {
      case "FLAT_PRICE":
        return "Flat Price";
      case "PER_HOUR":
        return "Per Hour";
      case "PER_GUEST":
        return "Per Guest";
      default:
        return "";
    }
  };
  return (
    <div className="max-h-[200px] overflow-y-auto">
      <Table>
        <TableHeader className="bg-off-white sticky top-0 z-10 uppercase">
          <TableRow ignoreHover>
            <TableHead className="group px-4 py-6">Day</TableHead>
            <TableHead className="group px-4 py-6">Month</TableHead>
            <TableHead className="group px-4 py-6">Price type</TableHead>
            <TableHead className="group px-4 py-6">Price per Unit (AUD)</TableHead>
            <TableHead className="group px-4 py-6">Description</TableHead>
            <TableHead className="group px-4 py-6 w-24">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {BeveragePrice.map((item, index) => (
            <TableRow key={item.id ?? index}>
              <TableCell>{formatDayRanges(item.days)}</TableCell>
              <TableCell>{formatMonthRanges(item.months)}</TableCell>
              <TableCell>{formatPriceType(String(item.priceType))}</TableCell>
              <TableCell>{item.price}</TableCell>
              <TableCell>{item.description}</TableCell>
              <TableCell>
                {!readOnly && (
                  <div className="flex items-center gap-4">
                    {/* Edit button */}
                    <Button
                      type="button"
                      variant="table"
                      size="table"
                      onClick={() => onEdit(index)}
                    >
                      <SquarePenIcon className="size-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="table"
                      size="table"
                      onClick={() => onDelete(index)}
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
  );
}
