import { CateringForm } from "@admin/server/api/schemas/vessel/packages-tickets";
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
import { ChevronDown, ChevronUp } from "lucide-react";
import { useEffect, useState } from "react";

import { useVesselForm } from "../../../_hooks/vessel-form";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (caterings: CateringForm[]) => void;
  defaultSelected?: CateringForm[];
}

export function CateringDialog({ open, onOpenChange, onSubmit, defaultSelected = [] }: Props) {
  const [selectedMenus, setSelectedMenus] = useState<CateringForm[]>([]);
  const { vessel } = useVesselForm();

  useEffect(() => {
    if (open) {
      setSelectedMenus(defaultSelected);
    }
  }, [open]);

  const getItemSelected = (menuId: number): Record<string, any> => {
    const entry = selectedMenus.find((s) => s.cateringMenu.id === menuId);
    if (!entry) return {};
    try {
      return JSON.parse(entry.itemSelected);
    } catch {
      return {};
    }
  };

  const updateItemSelected = (menu: any, menuItemId: string, changes: Record<string, any>) => {
    console.log("menuUpdate", menu);
    setSelectedMenus((prev) => {
      const existing = prev.find((s) => s.cateringMenu.id === menu.id);
      const existingData = existing ? JSON.parse(existing.itemSelected) : {};

      const updatedItems = {
        ...(existingData.items || {}),
        [menuItemId]: {
          ...(existingData.items?.[menuItemId] || {}),
          ...changes,
        },
      };

      const updated = {
        cateringMenu: menu,
        itemSelected: JSON.stringify({
          ...existingData,
          selected: true,
          items: updatedItems,
        }),
      };

      return [...prev.filter((s) => s.cateringMenu.id !== menu.id), updated];
    });
  };

  const toggleMenu = (menu: any) => {
    const exists = selectedMenus.find((s) => s.cateringMenu.id === menu.id);
    if (exists) {
      setSelectedMenus((prev) => prev.filter((s) => s.cateringMenu.id !== menu.id));
    } else {
      setSelectedMenus((prev) => [
        ...prev,
        {
          cateringMenu: menu,
          itemSelected: JSON.stringify({
            selected: true,
            quantity: 1,
            selectedKeys: [],
          }),
        },
      ]);
    }
  };

  const isMenuSelected = (menuId: number) => getItemSelected(menuId).selected === true;

  const handleQuantityChange = (menu: any, menuItemId: string, quantity: number) => {
    updateItemSelected(menu, menuItemId, { quantity });
  };

  const toggleSubMenuItem = (menu: any, menuItemId: string, key: string) => {
    console.log("menuItemId", menuItemId);
    const current = getItemSelected(menu.id);
    console.log("current", current);
    const menuItemData = current.items?.[menuItemId] || {};
    const selectedKeys: string[] = menuItemData.selectedKeys || [];
    const exists = selectedKeys.includes(key);
    const newKeys = exists ? selectedKeys.filter((k) => k !== key) : [...selectedKeys, key];
    updateItemSelected(menu, menuItemId, { selectedKeys: newKeys });
  };

  const isSubMenuItemChecked = (menuId: number, menuItemId: string, key: string) => {
    const current = getItemSelected(menuId);
    return current.items?.[menuItemId]?.selectedKeys?.includes(key);
  };

  const getQuantity = (menuId: number, menuItemId: string) => {
    const current = getItemSelected(menuId);
    return current.items?.[menuItemId]?.quantity ?? 1;
  };

  //toggle
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({});
  const toggleOpen = (id: string) => {
    setOpenMenus((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSubmit = () => {
    console.log("selectedMenus", selectedMenus);
    onSubmit(selectedMenus);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl w-[800px]">
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle>Select Catering Menus</DialogTitle>
          <DialogClose asChild>
            <button type="button" className="text-black-500">
              ✕
            </button>
          </DialogClose>
        </DialogHeader>

        <div className="rounded-lg max-h-[400px] overflow-auto">
          {vessel?.foodAndBeverages?.cateringMenus?.length === 0 ? (
            <div className="text-center italic text-muted py-6">
              No catering menus available. Please configure them in{" "}
              <strong>Food & Beverages Management</strong>.
            </div>
          ) : (
            <div>
              <Table containerClassName="mb-4">
                <TableHeader className="bg-off-white sticky top-0 z-10">
                  <TableRow ignoreHover>
                    <TableHead className="w-[80%] py-6 pl-6">Name/Description</TableHead>
                    <TableHead className="w-[20%] text-center">Quantity</TableHead>
                  </TableRow>
                </TableHeader>
              </Table>

              {vessel?.foodAndBeverages?.cateringMenus.map((catering: any) => {
                const menu = catering.cateringMenu ?? catering;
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
                          const key = `menuItem-${menuItem.uuid}`;
                          const isItemChecked = isSubMenuItemChecked(menu.id, menuItem.uuid, key);

                          return (
                            <TableRow key={key} className="hover:!bg-transparent">
                              <TableCell>
                                <div className="pl-2 mb-3">
                                  <div className="flex items-center gap-2">
                                    <Checkbox
                                      checked={isItemChecked}
                                      onCheckedChange={() =>
                                        toggleSubMenuItem(menu, menuItem.uuid, key)
                                      }
                                    />
                                    <div className="ml-4">
                                      <div className="font-medium">{menuItem.name}</div>
                                      <div className="text-input-label text-sm mt-2">
                                        {menuItem.description}
                                      </div>
                                    </div>
                                  </div>
                                  {isItemChecked &&
                                    menuItem.subItems?.map((subItem: any) => {
                                      const menuId = `${menu.id}-${menuItem.uuid}-${subItem.subCateringMenu?.uuid}`;
                                      const isOpen = openMenus[menuId];

                                      return (
                                        <div key={menuId} className="ml-[60px] mt-6">
                                          {/* Header: clickable to toggle */}
                                          <div
                                            className="font-medium text-sm mb-2 flex items-center justify-between cursor-pointer select-none"
                                            onClick={() => toggleOpen(menuId)}
                                          >
                                            {subItem.subCateringMenu?.menuName}
                                            <span className="mr-2">
                                              {isOpen ? <ChevronUp /> : <ChevronDown />}
                                            </span>
                                          </div>

                                          {/* Content: show when open */}
                                          {isOpen && (
                                            <ul className="list-disc text-sm pl-6 transition-all duration-200">
                                              {subItem.subCateringMenu?.menuItems?.map(
                                                (subMenuItem: any) => {
                                                  const smKey = `${subItem.subCateringMenu.id}-${subMenuItem.uuid}`;
                                                  const checked = isSubMenuItemChecked(
                                                    menu.id,
                                                    menuItem.uuid,
                                                    smKey
                                                  );
                                                  return (
                                                    <li
                                                      key={`subMenuItem-${smKey}`}
                                                      className="flex items-center gap-2"
                                                    >
                                                      <Checkbox
                                                        checked={checked}
                                                        onCheckedChange={() =>
                                                          toggleSubMenuItem(
                                                            menu,
                                                            menuItem.uuid,
                                                            smKey
                                                          )
                                                        }
                                                        className="mb-4"
                                                      />
                                                      <span
                                                        className={`text-sm ml-1 mb-4 text-input-label ${
                                                          checked ? "" : "text-muted"
                                                        }`}
                                                      >
                                                        {subMenuItem.name}
                                                      </span>
                                                    </li>
                                                  );
                                                }
                                              )}
                                            </ul>
                                          )}
                                        </div>
                                      );
                                    })}
                                </div>
                              </TableCell>

                              <TableCell className="text-right align-top mb-2">
                                <NumberBox
                                  min={1}
                                  max={99999}
                                  disabled={!isChecked}
                                  value={getQuantity(menu.id, menuItem.uuid)}
                                  onChange={(val) =>
                                    handleQuantityChange(menu, menuItem.uuid, Number(val))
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
            </div>
          )}
        </div>

        <DialogFooter className="mt-4 justify-end">
          <LoadingButton onClick={handleSubmit}>Add Catering Menus</LoadingButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
