import { withCashier } from "@client/app/(authed)/bookings/_helpers/cashier";
import { ZFabService } from "@client/app/(authed)/bookings/_schemas/z-fab-service";
import { CateringMenu } from "@workspace/schemas/menus-catering";

export class CateringSerializer {
  constructor(
    private readonly originCaterings: any[],
    private readonly guestAmount: number = 0,
    private readonly charterType: string = "PRIVATE_CHARTER"
  ) {
    this.originCaterings =
      originCaterings.map((e: any) => {
        const quantity = e.itemSelected.split("_")[0];
        const menuItemUUIDs = e.itemSelected.split("_").slice(1);
        const otherFields = e.itemSelected.split("|");
        const additionalFeeValue = otherFields
          .find((field: any) => field.includes("additionalFeeValue"))
          ?.split("=")[1];
        const deliveryFeeValue = otherFields
          .find((field: any) => field.includes("deliveryFeeValue"))
          ?.split("=")[1];
        const addedSubTotalCatering = otherFields
          .find((field: any) => field.includes("addedSubTotalCatering"))
          ?.split("=")[1];
        const addedTotalExtraFee = otherFields
          .find((field: any) => field.includes("addedTotalExtraFee"))
          ?.split("=")[1];
        const parentId = otherFields
          .find((field: any) => field.includes("parentId"))
          ?.split("=")[1];

        e.cateringMenu.quantity = parseFloat(quantity) || 0;
        e.cateringMenu.isSelected = true;
        e.cateringMenu.additionalFeeValue = parseFloat(additionalFeeValue) || 0;
        e.cateringMenu.deliveryFeeValue = parseFloat(deliveryFeeValue) || 0;
        e.cateringMenu.addedSubTotalCatering = parseFloat(addedSubTotalCatering) || 0 || 0;
        e.cateringMenu.addedTotalExtraFee = parseFloat(addedTotalExtraFee) || 0;
        e.cateringMenu.parentId = parentId === "undefined" ? null : parentId;
        e.cateringMenu.menuItems.forEach((menuItem: any) => {
          if (menuItemUUIDs.includes(menuItem.uuid)) {
            menuItem.isSelected = true;
          }

          if (menuItem.subItems) {
            menuItem.subItems.forEach((subItem: any) => {
              if (menuItemUUIDs.includes(subItem.uuid)) {
                subItem.isSelected = true;
              }

              if (subItem.subCateringMenu) {
                subItem.subCateringMenu.menuItems.forEach((subCateringMenu: any) => {
                  if (menuItemUUIDs.includes(subCateringMenu.uuid)) {
                    subCateringMenu.isSelected = true;
                  }
                });
              }
            });
          }
        });

        return e.cateringMenu;
      }) || [];
  }

  serialize(): ZFabService[] {
    const cateringMenus: CateringMenu[] = this.originCaterings;
    const serializedCaterings: ZFabService[] = [];

    cateringMenus.forEach((cateringMenu) => {
      cateringMenu?.menuItems?.forEach((menuItem) => {
        if (menuItem?.isSelected) {
          serializedCaterings.push(
            withCashier({
              id: cateringMenu?.parentId ? cateringMenu?.parentId : cateringMenu?.id || 0,
              parentId: cateringMenu?.parentId || "",
              isChild: cateringMenu?.parentId ? true : false,
              documentId: cateringMenu?.documentId || "",
              menuName: cateringMenu?.menuName || "",
              menuStatus: cateringMenu?.menuStatus || "",
              pricingModel: cateringMenu?.pricingModel || "",
              chefRequired: cateringMenu?.chefRequired || false,
              requireOneChef: cateringMenu?.requireOneChef || 0,
              requireTwoChef: cateringMenu?.requireTwoChef || 0,
              isSelected: menuItem?.isSelected || false,
              price: this.charterType === "PRIVATE_CHARTER" ? menuItem?.price || 0 : 0,
              priceType: "perGuest",
              quantity: (cateringMenu as any)?.quantity || 0,
              guestAmount: (cateringMenu as any)?.quantity || 0,
              additionalFeeValue: (cateringMenu as any)?.additionalFeeValue || 0,
              deliveryFeeValue: (cateringMenu as any)?.deliveryFeeValue || 0,
              addedSubTotalCatering: (cateringMenu as any)?.addedSubTotalCatering || 0,
              addedTotalExtraFee: (cateringMenu as any)?.addedTotalExtraFee || 0,
              deliveryFee:
                this.charterType === "PRIVATE_CHARTER"
                  ? (cateringMenu as any)?.deliveryFee || 1
                  : 0,
              deliveryFeeOffer: (cateringMenu as any)?.deliveryFeeOffer || 1,
              additionalFee: {
                minQuantity: cateringMenu?.minimumQuantity || 0,
                maxQuantity: cateringMenu?.maximumQuantity || 0,
                percentage: cateringMenu?.percentageCharge || 0,
                value: 0,
              },
              menuItem: {
                id: menuItem?.id || 0,
                name: menuItem?.name || "",
                description: menuItem?.description || "",
                price: menuItem?.price || 0,
                uuid: menuItem?.uuid || "",
                fixedNumberGuess: menuItem?.fixedNumberGuess || false,
                type: menuItem?.type || "",
                minimumQtyValue: Number(menuItem?.minimumQtyValue) || 1,
                spendingRuleValue: Number(menuItem?.spendingRuleValue) || 0,
                applicableTime: menuItem?.applicableTime || false,
                days: (menuItem?.days || "") as any,
                months: (menuItem?.months || "") as any,
                image: (menuItem?.image || "") as any,
                subItems: (menuItem?.subItems || []) as any,
                isSelected: menuItem?.isSelected || false,
              },
            } as any) as any
          );
        }
      });
    });

    return serializedCaterings;
  }
}
