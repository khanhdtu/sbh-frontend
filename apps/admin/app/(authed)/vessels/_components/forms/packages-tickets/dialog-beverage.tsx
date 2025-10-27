import { BeverageForm } from "@admin/server/api/schemas/vessel/packages-tickets";
import { LoadingButton } from "@workspace/ui/components/button";
import { Checkbox } from "@workspace/ui/components/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog";
import { NumberBox } from "@workspace/ui/components/number";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { useEffect, useState } from "react";

import { useVesselForm } from "../../../_hooks/vessel-form";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (beverages: BeverageForm[]) => void;
  defaultSelected?: BeverageForm[];
}

export function BeverageDialog({ open, onOpenChange, onSubmit, defaultSelected = [] }: Props) {
  const [selectedMenus, setSelectedMenus] = useState<BeverageForm[]>([]);
  const { vessel } = useVesselForm();

  useEffect(() => {
    if (open) {
      setSelectedMenus(defaultSelected);
    }
  }, [open]);

  const availableMenus = (vessel?.foodAndBeverages?.beverageMenus ?? []).map((b: any) =>
    b.beverageMenu ? b.beverageMenu : b
  );

  // const getItemSelected = (menuId: number) => {
  //   const entry = selectedMenus.find((s) => s.beverageMenu.id === menuId);
  //   if (!entry) return { items: {} };
  //   try {
  //     return JSON.parse(entry.itemSelected);
  //   } catch {
  //     return { items: {} };
  //   }
  // };

  // const updateItemSelected = (menu: any, menuItemId: string, changes: Record<string, any>) => {
  //   setSelectedMenus((prev) => {
  //     const existing = prev.find((s) => s.beverageMenu.id === menu.id);
  //     const existingData = existing ? JSON.parse(existing.itemSelected) : { items: {} };

  //     const updatedItems = {
  //       ...(existingData.items || {}),
  //       [menuItemId]: {
  //         ...(existingData.items?.[menuItemId] || {}),
  //         ...changes,
  //       },
  //     };

  //     const updated = {
  //       beverageMenu: menu,
  //       itemSelected: JSON.stringify({
  //         items: updatedItems,
  //       }),
  //     };

  //     return [...prev.filter((s) => s.beverageMenu.id !== menu.id), updated];
  //   });
  // };

  const toggleMenu = (menu: any) => {
    const exists = selectedMenus.find((s) => s.beverageMenu.id === menu.id);
    if (exists) {
      setSelectedMenus((prev) => prev.filter((s) => s.beverageMenu.id !== menu.id));
    } else {
      setSelectedMenus((prev) => [
        ...prev,
        {
          beverageMenu: menu,
          itemSelected: JSON.stringify({ items: {} }),
        },
      ]);
    }
  };

  const isMenuSelected = (menuId: number) => {
    return !!selectedMenus.find((s) => s.beverageMenu.id === menuId);
  };

  const toggleMenuItem = (menu: any, menuItem: any) => {
    setSelectedMenus((prev) => {
      const existing = prev.find((s) => s.beverageMenu.id === menu.id);
      const existingData = existing ? JSON.parse(existing.itemSelected) : { items: {} };

      const currentItem = existingData.items?.[menuItem.id] || {};
      const updatedItem = {
        ...currentItem,
        selected: !currentItem.selected,
        quantity: currentItem.quantity ?? 1,
      };

      const updatedItems = {
        ...existingData.items,
        [menuItem.id]: updatedItem,
      };

      const updated = {
        beverageMenu: { id: menu.id, menuName: menu.menuName, menuItems: menu.menuItems },
        itemSelected: JSON.stringify({ items: updatedItems }),
      };

      return [...prev.filter((s) => s.beverageMenu.id !== menu.id), updated];
    });
  };

  // const isMenuItemChecked = (menuId: number, menuItemId: string) => {
  //   const current = getItemSelected(menuId);
  //   return current.items?.[menuItemId]?.selected === true;
  // };

  const getQuantity = (menuId: number, menuItemId: string) => {
    const found = selectedMenus.find((s) => s.beverageMenu.id === menuId);
    if (!found) return 1;
    const items = JSON.parse(found.itemSelected)?.items || {};
    return items[menuItemId]?.quantity ?? 1;
  };

  const handleQuantityChange = (menu: any, menuItemId: string, quantity: number) => {
    setSelectedMenus((prev) => {
      const existing = prev.find((s) => s.beverageMenu.id === menu.id);
      const existingData = existing ? JSON.parse(existing.itemSelected) : { items: {} };

      const currentItem = existingData.items?.[menuItemId] || { selected: true };

      const updatedItems = {
        ...existingData.items,
        [menuItemId]: { ...currentItem, quantity },
      };

      const updated = {
        beverageMenu: { id: menu.id, menuName: menu.menuName, menuItems: menu.menuItems },
        itemSelected: JSON.stringify({ items: updatedItems }),
      };

      return [...prev.filter((s) => s.beverageMenu.id !== menu.id), updated];
    });
  };

  const handleSubmit = () => {
    onSubmit(selectedMenus);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl w-[800px]">
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle>Select Beverage Menus</DialogTitle>
          <DialogClose asChild>
            <button type="button" className="text-black-500">
              ✕
            </button>
          </DialogClose>
        </DialogHeader>

        <div className="rounded-lg max-h-[400px] overflow-auto">
          {availableMenus.length === 0 ? (
            <div className="text-center italic text-muted py-6">
              No beverage menus available. Please configure them in{" "}
              <strong>Food & Beverages Management</strong>.
            </div>
          ) : (
            <>
              <Table containerClassName="mb-4">
                <TableHeader className="bg-off-white sticky top-0 z-10">
                  <TableRow ignoreHover>
                    <TableHead className="w-[80%] py-6 pl-6">Name/Description</TableHead>
                    <TableHead className="w-[20%] text-center">Quantity</TableHead>
                  </TableRow>
                </TableHeader>
              </Table>

              {availableMenus.map((menu: any) => {
                const isChecked = isMenuSelected(menu.id);

                return (
                  <Table key={`menu-${menu.id}`} containerClassName="mb-4">
                    <TableHeader className="bg-off-white sticky top-0 z-10">
                      <TableRow ignoreHover>
                        <TableHead className="w-[80%] py-6 pl-6">
                          <div className="flex items-center gap-2">
                            <Checkbox
                              checked={isChecked}
                              onCheckedChange={() => toggleMenu(menu)}
                            />
                            <span className="capitalize text-black text-[17px]">
                              {menu.menuName}
                            </span>
                          </div>
                        </TableHead>
                        <TableHead className="w-[20%]" />
                      </TableRow>
                    </TableHeader>

                    <TableBody>
                      {isChecked &&
                        menu.menuItems?.map((menuItem: any) => {
                          // const checked = isMenuItemChecked(menu.id, menuItem.uuid);

                          return (
                            <TableRow key={menuItem.uuid} className="hover:!bg-transparent">
                              <TableCell>
                                <div className="pl-2 mb-3">
                                  <div className="flex items-center gap-2">
                                    <Checkbox
                                      checked={selectedMenus.some(
                                        (s) =>
                                          s.beverageMenu.id === menu.id &&
                                          JSON.parse(s.itemSelected)?.items?.[menuItem.id]?.selected
                                      )}
                                      onCheckedChange={() => toggleMenuItem(menu, menuItem)}
                                    />
                                    <div className="ml-4">
                                      <div className="font-medium">{menuItem.name}</div>
                                      <div className="max-w-[55ch] whitespace-normal break-words text-input-label text-sm mt-2">
                                        {menuItem.description}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </TableCell>

                              <TableCell className="text-right align-top mb-2">
                                <NumberBox
                                  min={1}
                                  max={99999}
                                  disabled={
                                    !selectedMenus.some(
                                      (s) =>
                                        s.beverageMenu.id === menu.id &&
                                        JSON.parse(s.itemSelected)?.items?.[menuItem.id]?.selected
                                    )
                                  }
                                  value={getQuantity(menu.id, menuItem.id)}
                                  onChange={(val) =>
                                    handleQuantityChange(menu, menuItem.id, Number(val))
                                  }
                                />
                              </TableCell>
                            </TableRow>
                          );
                        })}
                    </TableBody>
                  </Table>
                );
              })}
            </>
          )}
        </div>

        <DialogFooter className="mt-4 justify-end">
          <LoadingButton onClick={handleSubmit}>Add Beverage Menus</LoadingButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
