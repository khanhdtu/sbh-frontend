import { type ZForm } from "@client/app/(authed)/bookings/_schemas/z-form";
import { Button } from "@workspace/ui/components/button";
import { Row } from "@workspace/ui/components/flex";
import { Column } from "@workspace/ui/components/flex";
import { IconHeading } from "@workspace/ui/components/icon-heading";
import { PlusMinusIcon } from "@workspace/ui/components/icons/plus-minus";
import { ImageGroup } from "@workspace/ui/components/image-group";
import { Label } from "@workspace/ui/components/label";
import { RadioGroup } from "@workspace/ui/components/radio-group";
import { RadioGroupItem } from "@workspace/ui/components/radio-group";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { Text } from "@workspace/ui/components/text";
import { AlertTriangle, Utensils } from "lucide-react";
import { ReactNode, useCallback } from "react";
import { UseFormReturn } from "react-hook-form";

import { formatNumber } from "../../_helpers/formater";
import { ZFabService } from "../../_schemas/z-fab-service";
import { CateringServiceDialog } from "../_dialogs/CateringServiceDialog";
import { PriceColumnTable as PriceColumnContext } from "../_tables/_priceColumnTable";

export function CateringServiceTable({
  form,
  menus,
  guestAmount,
  isPrivateCharter,
}: {
  form: UseFormReturn<ZForm>;
  menus: any[];
  guestAmount?: number;
  isPrivateCharter?: boolean;
}) {
  const availableCaterings = form.watch("availableCaterings");
  const addedCaterings = form.watch("addedCaterings");
  const subTotalMinCatering = form.watch("subTotalMinCatering") || 0;
  const addedSubTotalCatering = form.watch("addedSubTotalCatering") || 0;
  const addedTotalExtraFee = form.watch("addedTotalExtraFee") || 0;
  const charterType = form.watch("charterTypeId") || "PACKAGE";

  const onAddCatering = useCallback(
    (services: ZFabService[], addedSubTotalCatering: number, addedTotalExtraFee: number = 0) => {
      form.setValue("addedCaterings", services);
      form.setValue("addedSubTotalCatering", addedSubTotalCatering);
      form.setValue("addedTotalExtraFee", addedTotalExtraFee);
    },
    [form]
  );

  const handleRadioChange = useCallback(
    (value: string) => {
      form.setValue("addedByoCaterings", value === "byo-catering");
    },
    [form]
  );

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

  // Helper function để lấy description chi tiết từ menuItem
  const buildColumnMenuDescription = useCallback(
    (description: string, menuItems: any, uniqueId: string = "") => {
      if (!menuItems) return "";

      return (
        <Column className="space-y-2">
          <Text className="text-lg text-black break-words" value={description} />

          {menuItems?.map((menuItem: any, menuItemIndex: number) => (
            <Column
              key={`${uniqueId}-menuItem-${menuItem.id || menuItemIndex}`}
              className="text-neutral-gray break-words"
            >
              {/* Main menu item */}
              {menuItem.description && (
                <Text
                  key={`${uniqueId}-description-${menuItem.id || menuItemIndex}`}
                  className="text-md text-black"
                >
                  <div
                    className="whitespace-pre-wrap text-sm"
                    dangerouslySetInnerHTML={{ __html: menuItem.description }}
                  />
                </Text>
              )}

              {/* Sub items */}
              {menuItem.subItems?.map((subItem: any, subItemIndex: number) => (
                <Column
                  key={`${uniqueId}-subItem-${menuItemIndex}-${subItem.id || subItemIndex}`}
                  className="mt-1"
                >
                  <Text
                    className="text-sm text-black"
                    value={`${subItem.subCateringMenu?.menuName}:`}
                  />
                  {subItem.subCateringMenu?.menuItems?.map(
                    (subMenuItem: any, subMenuItemIndex: number) => (
                      <Text
                        key={`${uniqueId}-subMenuItem-${menuItemIndex}-${subItemIndex}-${subMenuItem.id || subMenuItemIndex}`}
                        className="text-neutral-gray pl-5"
                      >
                        <div
                          className="whitespace-pre-wrap text-sm"
                          dangerouslySetInnerHTML={{
                            __html: subMenuItem.name + ": " + subMenuItem.description,
                          }}
                        />
                      </Text>
                    )
                  )}
                </Column>
              ))}
            </Column>
          ))}
        </Column>
      );
    },
    []
  );

  const buildSubMenuContext = useCallback((item: any) => {
    const menuGroups: ReactNode[] = [];

    // Nhóm theo từng menu item chính
    if (item.menuItem) {
      const subItems: ReactNode[] = [];

      // Lấy sub-menu items đã được select using isSelected flag
      item.menuItem.subItems?.forEach((subItem: any) => {
        const isSubMenuSelected = subItem.isSelected;

        if (isSubMenuSelected) {
          // Lấy sub-menu item details đã được select using isSelected flag
          const selectedSubMenuItems: ReactNode[] = [];

          subItem.subCateringMenu?.menuItems?.forEach((subMenuItem: any) => {
            const isSubMenuItemSelected = subMenuItem.isSelected;

            if (isSubMenuItemSelected) {
              selectedSubMenuItems.push(
                <div key={`${subItem.subCateringMenu?.id}-${subMenuItem.id}`} className="pl-0">
                  <Text value={subMenuItem.name} className="text-sm text-gray-600" />
                </div>
              );
            }
          });

          // Nếu có sub-menu items được select, hiển thị chúng
          if (selectedSubMenuItems.length > 0) {
            subItems.push(
              <Column
                key={`subMenu-${item.menuItem.id}-${subItem.subCateringMenu?.id}`}
                className="gap-1"
              >
                {/* Hiển thị tên subCateringMenu */}
                <Text
                  value={subItem.subCateringMenu?.menuName || "Selected Item"}
                  className="text-sm font-medium text-gray-700"
                />
                {/* Sub menu items với margin left */}
                <div className="ml-4">{selectedSubMenuItems}</div>
              </Column>
            );
          } else {
            // If subItem is selected but no subMenuItems are selected, show the subItem name
            subItems.push(
              <Column
                key={`subMenu-${item.menuItem.id}-${subItem.subCateringMenu?.id}`}
                className="gap-1"
              >
                <Text
                  value={subItem.subCateringMenu?.menuName || "Selected Item"}
                  className="text-sm font-medium text-gray-700"
                />
              </Column>
            );
          }
        }
      });

      // Hiển thị tất cả sub-items đã được select
      if (subItems.length > 0) {
        menuGroups.push(
          <Column key={`menuItem-${item.menuItem.id}`} className="gap-1">
            {subItems}
          </Column>
        );
      }
    }

    return menuGroups.length > 0 ? (
      menuGroups
    ) : (
      <Text value="No items selected" className="text-sm text-gray-400" />
    );
  }, []);

  return (
    <Column className="gap-1">
      <IconHeading
        className="mb-5"
        icon={<Utensils className="size-5 text-neutral-gray" />}
        text="Catering & Beverages"
      />

      <Row className="gap-44">
        <Text value="Catering" />
        <Row className="gap-10 ml-auto">
          <RadioGroup
            value={form.watch("addedByoCaterings") ? "byo-catering" : "catering-service"}
            defaultValue="catering-service"
            className="flex"
            onValueChange={handleRadioChange}
          >
            <Row className="items-center space-x-2">
              <RadioGroupItem value="byo-catering" id="byo-catering" />
              <Label htmlFor="byo-catering">BYO Catering</Label>
            </Row>
            <Row className="items-center space-x-2">
              <RadioGroupItem value="catering-service" id="catering-service" />
              <Label htmlFor="catering-service">Catering Service</Label>
            </Row>
          </RadioGroup>
          {isPrivateCharter && (
            <CateringServiceDialog
              trigger={
                <Button
                  size="sm"
                  variant="outline"
                  className="border-red text-red -mt-4"
                  type="button"
                  disabled={!availableCaterings?.length}
                >
                  <PlusMinusIcon className="size-4" />
                  Services
                </Button>
              }
              onAddServices={onAddCatering}
              addedCateringServices={addedCaterings || []}
              availableCateringServices={availableCaterings || []}
              guestAmount={guestAmount || 1}
              subTotalMinCatering={subTotalMinCatering}
            />
          )}
        </Row>
      </Row>

      <Column className="rounded-xl border-table-divider">
        <Table>
          <TableHeader className="bg-off-white uppercase">
            <TableRow>
              <TableHead className="w-[1̀50px]">Image</TableHead>
              <TableHead>Menu</TableHead>
              <TableHead>Sub Menu</TableHead>
              <TableHead className="w-[120px]">Price</TableHead>
              <TableHead className="w-[120px]">Delivery Fee</TableHead>
              <TableHead className="w-[120px]">Additional Fee</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Subtotal (AUD)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {/* TICKET & PACKAGE CHARTER */}
            {!isPrivateCharter &&
              menus?.map((item: any, index: number) => (
                <TableRow key={item.id + index.toString()}>
                  <TableCell className="w-[150px]">
                    <Row className="items-center gap-2 justify-center">
                      {buildColumnImageContext(item)}
                    </Row>
                  </TableCell>
                  <TableCell>
                    <Column className="items-start">
                      <Text value={item.name || item.menuName} />
                    </Column>
                  </TableCell>
                  <TableCell>
                    <Column>
                      {buildColumnMenuDescription(
                        item.description,
                        item.menuItems,
                        `main-menu-${item.id}-${Date.now()}`
                      )}
                    </Column>
                  </TableCell>
                  <TableCell>
                    <Text value={`${item.price || 0}`} className="text-lg text-red-600" />
                  </TableCell>
                  <TableCell>
                    <Text
                      value={charterType === "PACKAGE" ? 0 : item.deliveryFee || 0}
                      className="text-center"
                    />
                  </TableCell>
                  <TableCell>
                    <Text
                      value={charterType === "PACKAGE" ? 0 : item.additionalFee?.value || 0}
                      className="text-center"
                    />
                  </TableCell>
                  <TableCell>
                    <Text value={item.quantity || 1} className="text-center" />
                  </TableCell>
                  <TableCell>
                    <Text
                      value={`${item.subTotal?.toString() || (item.subTotal || item.price || 0) * (item.quantity || 1)}`}
                      className="text-lg text-red-600"
                    />
                  </TableCell>
                </TableRow>
              ))}
            {/* PRIVATE CHARTER */}
            {isPrivateCharter &&
              addedCaterings?.map((item: any, index: number) => (
                <TableRow key={item.id + index.toString()}>
                  <TableCell className="w-[150px]">
                    <Row className="items-center gap-2 justify-center">
                      {buildColumnImageContext(item)}
                    </Row>
                  </TableCell>
                  <TableCell>
                    <Column className="items-start">
                      <Text value={item.name || item.menuName} />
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
                    <PriceColumnContext service={item} />
                  </TableCell>
                  <TableCell>
                    <Row className="items-baseline gap-1">
                      <Text
                        value={formatNumber(item.deliveryFeeValue || 0)}
                        className="text-center"
                      />
                    </Row>
                  </TableCell>
                  <TableCell>
                    <Text
                      value={formatNumber(item.additionalFeeValue || 0)}
                      className="text-center"
                    />
                  </TableCell>
                  <TableCell>
                    <Text value={item.quantity || 1} className="text-center" />
                  </TableCell>
                  <TableCell>
                    <Row className="items-center justify-between gap-2">
                      <Text
                        value={`${item.subTotal?.toString() || (item.subTotal || item.price || 0) * (item.quantity || 1)}`}
                        className="text-lg text-red-600"
                      />
                    </Row>
                  </TableCell>
                </TableRow>
              ))}
            <TableRow>
              <TableCell colSpan={7} className="text-right">
                <Text
                  value={`The extra fee calculated based on the minimum requirements rule is <strong class="text-red text-[16px] ml-1">+${formatNumber(addedTotalExtraFee)}</strong>`}
                  className="text-[11px] text-gray-600"
                  dangerouslySetInnerHTML={true}
                />
              </TableCell>
              <TableCell className="relative py-1">
                <Row className="items-center justify-start gap-5">
                  <Text
                    value={`${formatNumber(addedSubTotalCatering + addedTotalExtraFee)}`}
                    className="text-lg text-red-600 font-medium"
                  />
                  {subTotalMinCatering > addedSubTotalCatering ? (
                    <Row className="items-center gap-1 text-red-700">
                      <AlertTriangle className="w-4 h-4" />
                      <Text value={`From ${subTotalMinCatering}`} className="text-sm" />
                    </Row>
                  ) : null}
                </Row>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Column>
    </Column>
  );
}
