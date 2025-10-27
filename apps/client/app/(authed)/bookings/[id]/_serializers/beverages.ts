import { ZFabService } from "@client/app/(authed)/bookings/_schemas/z-fab-service";
import { Beverage } from "@workspace/schemas/menus-beverage";

import { withCashier } from "../../_helpers/cashier";

export class BeverageSerializer {
  constructor(
    private readonly originBeverages: any[],
    private readonly charterDuration: number
  ) {
    this.originBeverages =
      originBeverages.map((e: any) => {
        const itemSelected = e.itemSelected || "1_";
        const quantity = parseInt(itemSelected?.split("_")?.[0] || "1");
        const menuItemIds = itemSelected?.split("_")?.slice(1);

        e.beverageMenu.quantity = quantity || 1;

        // If no specific menuUuid, select all menuItems
        if (!menuItemIds?.length) {
          e.beverageMenu.menuItems.forEach((menuItem: any) => {
            menuItem.isSelected = true;
          });
        } else {
          e.beverageMenu.menuItems.forEach((menuItem: any) => {
            if (menuItemIds?.includes(menuItem.id.toString())) {
              menuItem.isSelected = true;
            }

            if (menuItem.subItems) {
              menuItem.subItems.forEach((subItem: any) => {
                if (menuItemIds?.includes(subItem.id.toString())) {
                  subItem.isSelected = true;
                }

                if (subItem.subBeverageMenu) {
                  subItem.subBeverageMenu.menuItems.forEach((subBeverageMenu: any) => {
                    if (menuItemIds?.includes(subBeverageMenu.id.toString())) {
                      subBeverageMenu.isSelected = true;
                    }
                  });
                }
              });
            }
          });
        }

        return e.beverageMenu;
      }) || [];
  }

  serialize(): ZFabService[] {
    const beverages: Beverage[] = this.originBeverages;

    const serializedBeverages: ZFabService[] = [];

    beverages.forEach((beverageMenu: any) => {
      beverageMenu.menuItems.forEach((menuItem: any) => {
        if (menuItem?.isSelected) {
          serializedBeverages.push(
            withCashier({
              id: beverageMenu?.id || 0,
              documentId: beverageMenu?.documentId || "",
              name: beverageMenu?.name || "",
              menuName: beverageMenu?.menuName || "",
              menuStatus: beverageMenu?.menuStatus || "",
              pricingModel: beverageMenu?.pricingModel || "",
              quantity: parseInt(beverageMenu?.quantity || "1"),
              guestAmount: parseInt(beverageMenu?.quantity || "1"),
              duration: this.charterDuration || 1,
              price: menuItem?.price || 0,
              priceType: menuItem?.priceType || "perGuestxDuration",
              subTotal: 0,
              menuItem: {
                id: menuItem?.id || 0,
                description: menuItem?.description || "",
                name: menuItem?.name || "",
                price: menuItem?.price || 0,
              },
            } as any) as any
          );
        }
      });
    });

    return serializedBeverages;
  }
}
