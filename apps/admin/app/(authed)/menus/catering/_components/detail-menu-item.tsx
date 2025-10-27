import { MenuItem } from "@admin/server/api/schemas/menu-item";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";

type Props = {
  menuItems: MenuItem[];
};

export function DetailMenuItemTable({ menuItems }: Props) {
  return (
    <div className="max-h-[200px] overflow-y-auto">
      <Table>
        <TableHeader className="bg-off-white sticky top-0 z-10 uppercase">
          <TableRow ignoreHover>
            <TableHead className="group px-4 py-6">Name</TableHead>
            <TableHead className="group px-4 py-6">Description</TableHead>
            <TableHead className="group px-4 py-6">PrIce per person per hour (AUD)</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {menuItems.map((item, index) => (
            <TableRow key={index}>
              <TableCell>{item.itemName}</TableCell>
              <TableCell className="whitespace-pre-line">{item.description}</TableCell>
              <TableCell>AUD {item.pricePerPersonPerHour}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
