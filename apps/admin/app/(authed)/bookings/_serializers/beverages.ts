import { Beverage } from "@workspace/schemas/menus-beverage";

import { isMatchedAvailability } from "../_helpers/availabler";
import { ZFabService } from "../_schemas/z-fab-service";

export class BeverageSerializer {
  constructor(
    private readonly originBeverages: any[],
    private readonly guestAmount: number,
    private readonly charterDate: Date
  ) {
    this.originBeverages = originBeverages.flatMap((e: any) => e?.beverageMenu) || [];
  }

  serialize(): ZFabService[] {
    const charterDate = this.charterDate;
    const guestAmount = this.guestAmount;
    const beverages: Beverage[] = this.originBeverages;

    const serializedBeverages: ZFabService[] = [];

    beverages.forEach((beverageMenu: any) => {
      beverageMenu.menuItems.forEach((menuItem: any) => {
        const rule = { days: beverageMenu?.days || [], months: beverageMenu?.months || [] };
        const isApplied = beverageMenu?.applicableTime && isMatchedAvailability(rule, charterDate);
        let minQuantity = 1;
        let minSubTotal = 0;

        if (isApplied && beverageMenu.type === "MINIMUM_QTY") {
          minQuantity = Number(beverageMenu?.minimumQtyValue) || 1;
        }

        if (isApplied && beverageMenu.type === "SPENDING_RULE") {
          minSubTotal = Number(beverageMenu?.spendingRuleValue) || 0;
        }

        serializedBeverages.push({
          id: beverageMenu?.id || 0,
          documentId: beverageMenu?.documentId || "",
          name: beverageMenu?.name || "",
          menuName: beverageMenu?.menuName || "",
          menuStatus: beverageMenu?.menuStatus || "",
          pricingModel: beverageMenu?.pricingModel || "",
          minQuantity: minQuantity,
          minSubTotal: minSubTotal,
          maxQuantity: beverageMenu.fixedNumberGuess ? guestAmount : 999,
          menuItem: {
            id: menuItem?.id || 0,
            description: menuItem?.description || "",
            name: menuItem?.name || "",
            price: menuItem?.price || 0,
          },
        });
      });
    });

    return serializedBeverages;
  }
}
