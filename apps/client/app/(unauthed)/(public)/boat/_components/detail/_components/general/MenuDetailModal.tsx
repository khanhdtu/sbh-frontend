import { Button } from "@workspace/ui/components/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog";
import { Row } from "@workspace/ui/components/flex";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { ChevronDown, ChevronRight, XIcon } from "lucide-react";
import { useState } from "react";

type MenuProps = {
  cateringMenu: any;
  beverageMenu: any;
  name: string;
};

export function MenuDetailModal({
  menu,
  open,
  onOpenChange,
}: {
  menu: MenuProps;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const menuItemsCatering = menu?.cateringMenu?.menuItems || [];
  const menuItemsBeverage = menu?.beverageMenu?.menuItems || [];
  const [openIndexes, setOpenIndexes] = useState<number[]>([]);

  const toggle = (index: number) => {
    if (openIndexes.includes(index)) {
      setOpenIndexes(openIndexes.filter((i) => i !== index));
    } else {
      setOpenIndexes([...openIndexes, index]);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] flex flex-col min-w-2/3">
        <DialogHeader className="flex flex-row justify-between flex-shrink-0">
          <DialogTitle>{menu.name || ""}</DialogTitle>
          <DialogClose asChild>
            <Button className="max-h-5 w-5 p-0" variant="ghost" type="button">
              <XIcon className="size-5" />
              <span className="sr-only">Close</span>
            </Button>
          </DialogClose>
        </DialogHeader>
        <Table className="flex-1 overflow-auto min-h-0">
          <TableHeader className="bg-off-white uppercase sticky top-0 z-10">
            <TableRow>
              <TableHead className="w-[200px] sm:text-center">Image</TableHead>
              <TableHead>Name/ Description</TableHead>
              <TableHead className="w-[120px]">Price Per Unit ( AUD )</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {menuItemsCatering.length > 0 ? (
              <>
                {menuItemsCatering.map((service: any, index: number) => (
                  <TableRow key={service.id + index.toString()}>
                    <TableCell>
                      <Row className="items-center gap-2">
                        <Row className="max-h-40 min-w-[80px] bg-gray-200 rounded-lg items-center justify-center overflow-hidden">
                          <img
                            src={service.image?.url || "/svg/blank_img.svg"}
                            alt={
                              service.image?.url
                                ? service.name || service.menuName || "Service image"
                                : "Default image"
                            }
                            className="w-full h-full object-cover"
                          />
                        </Row>
                      </Row>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 mb-0">
                          <h4 className="font-medium text-gray-900 text-lg break-words whitespace-normal">
                            {service.name || service.menuName}
                          </h4>
                        </div>
                        {service.description && (
                          <p className="text-sm text-gray-600 mt-1 break-words whitespace-normal">
                            {service.description}
                          </p>
                        )}
                        {service.menuDescription &&
                          service.menuDescription !== service.description && (
                            <p className="text-sm text-gray-500 mt-1 break-words whitespace-normal">
                              {service.menuDescription}
                            </p>
                          )}
                      </div>

                      {/* Sub Items */}
                      <div className="space-y-2 mt-3">
                        {service.subItems?.length > 0 && (
                          <div className="space-y-1 ml-4">
                            {service.subItems.map((subItem: any, subIndex: number) => {
                              const isOpen = openIndexes.includes(subIndex);

                              return (
                                <div key={subIndex}>
                                  <div className="flex items-start gap-2">
                                    <div className="flex-1">
                                      <div
                                        className="flex items-center justify-between cursor-pointer text-sm font-medium text-gray-700 mb-1"
                                        onClick={() => toggle(subIndex)}
                                      >
                                        <div>
                                          {subItem.subCateringMenu?.menuName}
                                          <span className="text-xs text-gray-500 ml-2">
                                            ({subItem.limitNoOfItems})
                                          </span>
                                        </div>
                                        {isOpen ? (
                                          <ChevronDown className="w-4 h-4 text-gray-500" />
                                        ) : (
                                          <ChevronRight className="w-4 h-4 text-gray-500" />
                                        )}
                                      </div>

                                      {isOpen && subItem.subCateringMenu?.menuItems?.length > 0 && (
                                        <div className="space-y-1">
                                          {subItem.subCateringMenu.menuItems.map(
                                            (subMenuItem: any, subMenuItemIndex: number) => (
                                              <div
                                                key={subMenuItemIndex}
                                                className="flex items-start gap-2 pl-4"
                                              >
                                                <div className="text-xs text-gray-600 flex items-center gap-2">
                                                  <span className="w-2 h-2 bg-[#D32229] inline-block"></span>
                                                  <span className="text-gray-500">
                                                    {subMenuItem.name} : {subMenuItem.description}
                                                  </span>
                                                </div>
                                              </div>
                                            )
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <p>{service.price}</p>
                    </TableCell>
                  </TableRow>
                ))}
              </>
            ) : (
              <>
                {menuItemsBeverage.map((item: any, index: number) => (
                  <TableRow key={index}>
                    <TableCell>{item.name}</TableCell>
                    <TableCell className="whitespace-pre-line">{item.description}</TableCell>
                    <TableCell>AUD {item.price}</TableCell>
                  </TableRow>
                ))}
              </>
            )}
          </TableBody>
        </Table>
      </DialogContent>
    </Dialog>
  );
}
