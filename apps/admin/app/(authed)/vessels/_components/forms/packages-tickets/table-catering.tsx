import { CateringForm } from "@admin/server/api/schemas/vessel/packages-tickets";
import { PartialCateringMenu } from "@workspace/schemas/api-response";
import { Button } from "@workspace/ui/components/button";
import { NumberBox } from "@workspace/ui/components/number";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { Trash2 } from "lucide-react";

type Props = {
  caterings: CateringForm[];
  onRemove: (menuId: number, menuItemId: number) => void;
  onQuantityChange: (menuId: number, menuItemId: number, quantity: number) => void;
  readOnly?: boolean;
};

export function CateringTable({ caterings, onRemove, onQuantityChange, readOnly }: Props) {
  return (
    <div className="max-h-[250px] overflow-y-auto">
      <Table>
        <TableHeader className="bg-off-white sticky top-0 z-10">
          <TableRow ignoreHover>
            <TableHead className="w-[30%]">Catering Menu</TableHead>
            <TableHead className="w-[40%]">Name / Description</TableHead>
            <TableHead className="w-[20%]">Quantity</TableHead>
            <TableHead className="w-[10%]">Action</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {caterings.map((item) => {
            const parsed = (() => {
              try {
                return JSON.parse(item.itemSelected);
              } catch {
                return {};
              }
            })();

            const itemsMap: Record<string, { quantity: number; selectedKeys: string[] }> =
              parsed.items || {};

            const menu = item.cateringMenu as PartialCateringMenu;
            const menuItems = menu.menuItems ?? [];

            //console.log('itemsMap', itemsMap);
            //console.log('menuItems', menuItems);

            const selectedMenuItems = menuItems.filter(
              (menuItem: any) => itemsMap?.[menuItem.uuid]
            );

            return selectedMenuItems.length > 0 ? (
              selectedMenuItems.map((menuItem: any, i: number) => {
                const menuItemData = itemsMap[menuItem.uuid];
                const quantity = menuItemData?.quantity ?? 1;

                return (
                  <TableRow key={`${menu.id}-${menuItem.uuid}`}>
                    {i === 0 && (
                      <TableCell
                        className="align-top font-medium"
                        rowSpan={selectedMenuItems.length}
                      >
                        {menu.menuName}
                      </TableCell>
                    )}

                    <TableCell className="text-sm align-top">
                      <p className="font-medium mb-2">{menuItem.name}</p>
                      {menuItem.description && (
                        <p className="text-input-label text-xs">{menuItem.description}</p>
                      )}
                    </TableCell>

                    <TableCell className="align-top text-right">
                      <NumberBox
                        min={1}
                        max={99999}
                        value={quantity}
                        onChange={(val) => onQuantityChange(menu.id!, menuItem.uuid, Number(val))}
                        readOnly={readOnly}
                      />
                    </TableCell>

                    <TableCell className="align-top">
                      {!readOnly && (
                        <Button
                          type="button"
                          variant="table"
                          size="table"
                          onClick={() => onRemove(menu.id!, menuItem.uuid)}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow key={`empty-${menu.id}`}>
                <TableCell className="align-top font-medium">{menu.menuName}</TableCell>
                <TableCell className="text-sm align-top italic text-muted">
                  No selected items
                </TableCell>
                <TableCell className="align-top text-right">
                  <NumberBox
                    min={1}
                    max={99999}
                    value={0}
                    onChange={(val) => onQuantityChange(menu.id!, -1, Number(val))}
                    readOnly={readOnly}
                  />
                </TableCell>
                <TableCell className="align-top">
                  {!readOnly && (
                    <Button
                      type="button"
                      variant="table"
                      size="table"
                      onClick={() => onRemove(menu.id!, -1)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
