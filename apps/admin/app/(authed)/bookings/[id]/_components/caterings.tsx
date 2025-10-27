import { ZFabService } from "@admin/app/(authed)/bookings/_schemas/z-fab-service";
import { PriceColumnTable as PriceColumnContext } from "@admin/app/(authed)/bookings/create/_tables/_priceColumnTable";
import { Row } from "@workspace/ui/components/flex";
import { Column } from "@workspace/ui/components/flex";
import { IconHeading } from "@workspace/ui/components/icon-heading";
import { ImageGroup } from "@workspace/ui/components/image-group";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { Text } from "@workspace/ui/components/text";
import { Utensils } from "lucide-react";
import { ReactNode, useCallback } from "react";

export function CateringServiceTable({
  services,
  booking,
}: {
  services: ZFabService[];
  booking: any;
}) {
  const charterType = booking?.charterType || "PRIVATE_CHARTER";
  const buildColumnImageContext = useCallback((item: any) => {
    const allImages: any[] = [];

    // 1. Add main service image if exists
    if (item?.image?.url) {
      allImages.push({
        url: item.image.url,
        alt: item.name || item.menuName,
      });
    }

    // 2. Add image from menuItem (for private charter)
    if (item?.menuItem?.image?.url) {
      allImages.push({
        url: item.menuItem.image.url,
        alt: item.menuItem.name,
      });
    }

    // 3. Add images from menuItems (for ticket/package charter)
    if (item?.menuItems) {
      item.menuItems.forEach((menuItem: any) => {
        if (menuItem.image?.url) {
          allImages.push({
            url: menuItem.image.url,
            alt: menuItem.name,
          });
        }

        // 4. Add images from subItems
        menuItem.subItems?.forEach((subItem: any) => {
          if (subItem.subCateringMenu?.image?.url) {
            allImages.push({
              url: subItem.subCateringMenu.image.url,
              alt: subItem.subCateringMenu.menuName,
            });
          }

          // 5. Add images from subMenuItems
          subItem.subCateringMenu?.menuItems?.forEach((subMenuItem: any) => {
            if (subMenuItem.image?.url) {
              allImages.push({
                url: subMenuItem.image.url,
                alt: subMenuItem.name,
              });
            }
          });
        });
      });
    }

    // Remove duplicates based on URL
    const uniqueImages = allImages.filter(
      (img, index, self) => index === self.findIndex((t) => t.url === img.url)
    );

    if (!uniqueImages?.length) {
      return (
        <Row className="w-12 h-12 bg-gray-200 rounded-lg items-center justify-center overflow-hidden">
          <img
            src="/svg/blank_img.svg"
            alt="No image available"
            className="w-full h-full object-cover"
          />
        </Row>
      );
    }

    if (uniqueImages.length === 1) {
      return (
        <div className="w-12 h-12 bg-gray-200 rounded-lg overflow-hidden">
          <img
            src={uniqueImages[0].url}
            alt={uniqueImages[0].alt}
            className="w-full h-full object-cover"
          />
        </div>
      );
    }

    return <ImageGroup images={uniqueImages} maxDisplay={4} size="sm" showCounter={true} />;
  }, []);

  const buildSubMenuContext = useCallback((item: any) => {
    const menuGroups: ReactNode[] = [];

    // Main menu item
    if (item.menuItem?.isSelected) {
      const subItems: ReactNode[] = [];

      // Sub items
      item.menuItem.subItems?.forEach((subItem: any) => {
        if (
          subItem.subCateringMenu?.menuItems?.some((subMenuItem: any) => subMenuItem.isSelected)
        ) {
          const selectedSubMenuItems: ReactNode[] = [];

          subItem.subCateringMenu.menuItems.forEach((subMenuItem: any) => {
            if (subMenuItem.isSelected) {
              selectedSubMenuItems.push(
                <div key={`${subItem.subCateringMenu.id}-${subMenuItem.id}`} className="pl-0">
                  <Text value={subMenuItem.name} className="text-sm text-gray-600" />
                </div>
              );
            }
          });

          if (selectedSubMenuItems.length > 0) {
            subItems.push(
              <Column key={`subMenu-${subItem.subCateringMenu.id}`} className="gap-1">
                {/* Hiển thị tên subCateringMenu */}
                <Text
                  value={subItem.subCateringMenu?.menuName || "Selected Item"}
                  className="text-sm font-medium text-gray-700"
                />
                {/* Sub menu items với margin left */}
                <div className="ml-4">{selectedSubMenuItems}</div>
              </Column>
            );
          }
        }
      });

      // Display main menu item with its selected sub items
      if (subItems?.length) {
        menuGroups.push(
          <Column key={`menuItem-${item.menuItem.id}`} className="gap-1">
            {subItems}
          </Column>
        );
      } else {
        // Only main menu item selected, no sub items
        menuGroups.push(
          <div key={`menuItem-${item.menuItem.id}`} className="pl-0">
            <Text value={item.menuItem.name} className="text-sm text-gray-600" />
          </div>
        );
      }
    }

    return menuGroups.length > 0 ? (
      menuGroups
    ) : (
      <Text value="No items selected" className="text-sm text-gray-400" />
    );
  }, []);

  // const subTotalMinCatering = booking?.subTotalMinCatering || 0;

  function calculateAddFeeCateringMenuPrice(cateringMenu: any, menuItem: any): number {
    if (
      cateringMenu.additionalFee &&
      cateringMenu.additionalFee.minQuantity &&
      cateringMenu.additionalFee.maxQuantity
    ) {
      const { minQuantity, maxQuantity, percentage } = cateringMenu.additionalFee;
      const quantity = Number(cateringMenu?.quantity || 0);
      const price = Number(menuItem?.price || 0);

      const isValidQuantity = quantity >= minQuantity && quantity <= maxQuantity;
      if (!isValidQuantity) return 0;

      const total = price * quantity * (percentage / 100);

      return total;
    }

    return 0;
  }

  return (
    <Column className="gap-1">
      <IconHeading
        className="mb-5"
        icon={<Utensils className="size-5 text-neutral-gray" />}
        text="Catering & Beverages"
      />

      <Row className="gap-44">
        <Text value="Catering" />
      </Row>

      <Row className="rounded-xl border-table-divider">
        <Table>
          <TableHeader className="bg-off-white uppercase">
            <TableRow>
              <TableHead className="w-[1̀50px]">Image</TableHead>
              <TableHead>Menu</TableHead>
              <TableHead>Sub Menu</TableHead>
              <TableHead className="w-[120px]">Price</TableHead>
              <TableHead className="w-[120px]">Delivery Fee</TableHead>
              <TableHead>Additional Fee</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Subtotal (AUD)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {/* PRIVATE CHARTER */}
            {services.length ? (
              <>
                {services?.map((item: any, index: number) => (
                  <TableRow key={item.id + index.toString()}>
                    <TableCell className="w-[150px]">
                      <Row className="items-center gap-2 justify-center">
                        {buildColumnImageContext(item)}
                      </Row>
                    </TableCell>
                    <TableCell>
                      <Column className="items-start">
                        <Text value={item.name || item.menuName} className="font-medium" />
                        <Text
                          value={item.menuItem?.name}
                          className="text-sm text-gray-600 mt-1 break-words whitespace-normal"
                        />
                      </Column>
                    </TableCell>
                    <TableCell>
                      <Column className="gap-2">{buildSubMenuContext(item)}</Column>
                    </TableCell>
                    <TableCell>
                      {charterType === "PACKAGE" ? (
                        <Text value={"0"} className="text-lg" />
                      ) : (
                        <PriceColumnContext service={item} />
                      )}
                    </TableCell>
                    <TableCell>
                      <Text
                        value={item?.deliveryFeeValue?.toString() || "0"}
                        className="text-center"
                      />
                    </TableCell>
                    <TableCell>
                      <Text
                        value={
                          charterType === "PACKAGE"
                            ? "0"
                            : String(calculateAddFeeCateringMenuPrice(item, item.menuItem))
                        }
                        className="text-center"
                      />
                    </TableCell>
                    <TableCell>
                      <Text value={item.quantity?.toString() || "1"} className="text-center" />
                    </TableCell>
                    <TableCell>
                      <Row className="items-center justify-between gap-2">
                        <Text
                          value={charterType === "PACKAGE" ? "0" : item.subTotal?.toString()}
                          className="text-lg text-red-600"
                        />
                      </Row>
                    </TableCell>
                  </TableRow>
                ))}
              </>
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="text-center">
                  <Text value="No caterings" className="text-sm italic" />
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Row>
    </Column>
  );
}
