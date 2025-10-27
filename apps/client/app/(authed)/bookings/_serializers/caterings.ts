import { CateringMenu } from "@workspace/schemas/menus-catering";
import { set } from "date-fns";

import { isMatchedAvailability } from "../_helpers/availabler";
import { ZFabService } from "../_schemas/z-fab-service";

export class CateringSerializer {
  constructor(
    private readonly originCaterings: any[],
    private readonly guestAmount: number,
    private readonly charterDate: Date,
    private readonly charterDuration: number = 0
  ) {
    this.originCaterings =
      originCaterings.filter((i) => i && i.cateringMenu)?.flatMap((e: any) => e.cateringMenu) || [];
  }

  serialize(): ZFabService[] {
    const charterDate = this.charterDate;
    const guestAmount = this.guestAmount;
    const cateringMenus: CateringMenu[] = this.originCaterings;
    const serializedCaterings: ZFabService[] = [];

    const availableCaterings = cateringMenus
      .sort((a, b) => {
        // First priority: items with events go to top
        const aHasEvents = a.events && a.events.length > 0;
        const bHasEvents = b.events && b.events.length > 0;

        if (aHasEvents && !bHasEvents) return -1;
        if (!aHasEvents && bHasEvents) return 1;

        // Second priority: order (descending)
        const orderA = a.order || 0;
        const orderB = b.order || 0;
        return orderB - orderA;
      })
      .filter((cateringMenu) => {
        let isValidAvailability = true;

        if (cateringMenu.events?.length) {
          isValidAvailability = cateringMenu.events?.some((event) => {
            return event.datetimes?.some((datetime) => {
              const startDate = set(new Date(datetime.startDate), {
                hours: 0,
                minutes: 0,
                seconds: 0,
              });
              const endDate = set(new Date(datetime.endDate), {
                hours: 23,
                minutes: 59,
                seconds: 59,
              });
              const now = new Date(charterDate);
              return startDate <= now && endDate >= charterDate;
            });
          });
        } else {
          isValidAvailability =
            cateringMenu?.menuAvailability?.some((availability) => {
              return isMatchedAvailability(availability, charterDate);
            }) || false;
        }

        return isValidAvailability;
      });

    availableCaterings.forEach((cateringMenu) => {
      const children: any[] = [];

      cateringMenu?.menuItems?.forEach((menuItem, index) => {
        const isSelected = menuItem?.isSelected || false;
        const isSpendingRuleAllowAdditionalSelection =
          cateringMenu.minimumSpendRegulation === "EXTRA_FEE" ? true : false;
        let minQuantity = 0;
        let minSubTotal = 0;
        const minimumChefRequiredCharterHourRuleFound = cateringMenu?.minimumRequiredCharterHourRule
          ?.length
          ? cateringMenu?.minimumRequiredCharterHourRule?.find((rule) => {
              return (
                isMatchedAvailability(rule, charterDate) &&
                rule.applicableTime &&
                this.charterDuration >= (rule.minimumHour || 0)
              );
            })
          : true;
        const chefPriceFound = cateringMenu?.chefPrice?.find((chefPrice) => {
          return (
            isMatchedAvailability(chefPrice, charterDate) &&
            chefPrice.applicableTime &&
            minimumChefRequiredCharterHourRuleFound
          );
        });
        const isHasMenuItemSpendingRule =
          menuItem.applicableTime &&
          isMatchedAvailability({ days: menuItem?.days, months: menuItem?.months }, charterDate);

        if (isHasMenuItemSpendingRule && menuItem.type === "MINIMUM_QTY") {
          minQuantity = Number(menuItem?.minimumQtyValue) || 0;
        }

        if (isHasMenuItemSpendingRule && menuItem.type === "SPENDING_RULE") {
          minSubTotal = Number(menuItem?.spendingRuleValue) || 0;
        }

        if (!cateringMenu?.related?.length) {
          serializedCaterings.push({
            id: cateringMenu?.id || 0,
            childIds: cateringMenu?.related?.length
              ? cateringMenu?.related?.map((e: any) => e.id)
              : [],
            // parentIds: cateringMenu?.related?.length ? cateringMenu?.related?.map((e: any) => e.menuItems?.map((e: any) => e.id)) : [],
            documentId: cateringMenu?.documentId || "",
            menuName: cateringMenu?.menuName || "",
            menuStatus: cateringMenu?.menuStatus || "",
            pricingModel: cateringMenu?.pricingModel || "",
            chefRequired: cateringMenu?.chefRequired || false,
            chefPrice: chefPriceFound || null,
            requireOneChef: cateringMenu?.requireOneChef || 0,
            requireTwoChef: cateringMenu?.requireTwoChef || 0,
            staff: cateringMenu?.staff || null,
            staffPrice: cateringMenu?.pricePerHour || 0,
            qtyOrSpendingRule: cateringMenu?.qtyOrSpendingRule?.length
              ? cateringMenu?.qtyOrSpendingRule?.filter((rule) =>
                  isMatchedAvailability(rule, charterDate)
                )
              : null,
            isSpendingRuleAllowAdditionalSelection,
            extraFee: cateringMenu?.extraFee || 0,
            deliveryFee: cateringMenu?.deliveryFee || 0,
            deliveryFeeOffer: cateringMenu?.deliveryFeeOffer || 0,
            minQuantity,
            minSubTotal,
            maxQuantity: menuItem.fixedNumberGuess ? guestAmount : 999,
            isSelected,
            events: cateringMenu.events || [],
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
              minimumQtyValue: isHasMenuItemSpendingRule ? Number(menuItem?.minimumQtyValue) : 0,
              spendingRuleValue: isHasMenuItemSpendingRule
                ? Number(menuItem?.spendingRuleValue)
                : 0,
              applicableTime: menuItem?.applicableTime || false,
              days: (menuItem?.days || "") as any,
              months: (menuItem?.months || "") as any,
              image: (menuItem?.image || "") as any,
              subItems: (menuItem?.subItems || []) as any,
              isSelected: isSelected as any,
            },
            order: cateringMenu.events?.length ? 1 : 0,
          } as any);
        } else {
          children.push({
            id: cateringMenu?.id || 0,
            childId: cateringMenu.id + "_" + menuItem?.id || 0,
            documentId: cateringMenu?.documentId || "",
            menuName: cateringMenu?.menuName || "",
            menuStatus: cateringMenu?.menuStatus || "",
            pricingModel: cateringMenu?.pricingModel || "",
            chefRequired: cateringMenu?.chefRequired || false,
            chefPrice: chefPriceFound || null,
            requireOneChef: cateringMenu?.requireOneChef || 0,
            requireTwoChef: cateringMenu?.requireTwoChef || 0,
            staff: cateringMenu?.staff || null,
            staffPrice: cateringMenu?.pricePerHour || 0,
            qtyOrSpendingRule: cateringMenu?.qtyOrSpendingRule?.length
              ? cateringMenu?.qtyOrSpendingRule?.filter(
                  (rule) => rule.applicableTime && isMatchedAvailability(rule, charterDate)
                )
              : null,
            isSpendingRuleAllowAdditionalSelection,
            extraFee: cateringMenu?.extraFee || 0,
            deliveryFee: cateringMenu?.deliveryFee || 0,
            deliveryFeeOffer: cateringMenu?.deliveryFeeOffer || 0,
            minQuantity,
            minSubTotal,
            maxQuantity: menuItem.fixedNumberGuess ? guestAmount : 999,
            isSelected,
            events: cateringMenu.events || [],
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
              minimumQtyValue: isHasMenuItemSpendingRule ? Number(menuItem?.minimumQtyValue) : 0,
              spendingRuleValue: isHasMenuItemSpendingRule
                ? Number(menuItem?.spendingRuleValue)
                : 0,
              applicableTime: menuItem?.applicableTime || false,
              days: (menuItem?.days || "") as any,
              months: (menuItem?.months || "") as any,
              image: (menuItem?.image || "") as any,
              subItems: (menuItem?.subItems || []) as any,
              isSelected: isSelected as any,
            },
            order: cateringMenu.events?.length ? 1 : 0,
            isChild: true,
          });

          if (index === (cateringMenu?.menuItems?.length || 0) - 1) {
            cateringMenu.related?.forEach((relatedCatering: any) => {
              let isRelatedMenuValid = true;
              const _isSpendingRuleAllowAdditionalSelection =
                relatedCatering.minimumSpendRegulation === "EXTRA_FEE" ? true : false;

              if (relatedCatering.events?.length) {
                isRelatedMenuValid = relatedCatering.events?.some((event: any) => {
                  return event.datetimes?.some((datetime: any) => {
                    const startDate = set(new Date(datetime.startDate), {
                      hours: 0,
                      minutes: 0,
                      seconds: 0,
                    });
                    const endDate = set(new Date(datetime.endDate), {
                      hours: 23,
                      minutes: 59,
                      seconds: 59,
                    });
                    const now = new Date(charterDate);
                    return startDate <= now && endDate >= charterDate;
                  });
                });
              } else {
                isRelatedMenuValid = relatedCatering?.menuAvailability?.some(
                  (availability: any) => {
                    return isMatchedAvailability(availability, charterDate);
                  }
                );
              }

              if (!isRelatedMenuValid) {
                return;
              }

              relatedCatering.menuItems.forEach((relatedMenuItem: any) => {
                const isHasRelatedMenuItemSpendingRule =
                  relatedMenuItem.applicableTime &&
                  isMatchedAvailability(
                    { days: relatedMenuItem?.days, months: relatedMenuItem?.months },
                    charterDate
                  );

                let minRelatedMenuItemQuantity = 0;
                let minRelatedMenuItemSubTotal = 0;

                if (isHasRelatedMenuItemSpendingRule && relatedMenuItem.type === "MINIMUM_QTY") {
                  minRelatedMenuItemQuantity = Number(relatedMenuItem?.minimumQtyValue) || 0;
                }

                if (isHasRelatedMenuItemSpendingRule && relatedMenuItem.type === "SPENDING_RULE") {
                  minRelatedMenuItemSubTotal = Number(relatedMenuItem?.spendingRuleValue) || 0;
                }

                const minimumChefRequiredCharterHourRuleFound = relatedCatering
                  ?.minimumRequiredCharterHourRule?.length
                  ? relatedCatering?.minimumRequiredCharterHourRule?.find((rule: any) => {
                      return (
                        isMatchedAvailability(rule, charterDate) &&
                        rule.applicableTime &&
                        this.charterDuration >= (rule.minimumHour || 0)
                      );
                    })
                  : true;

                const chefPriceFound = relatedCatering?.chefPrice?.find((chefPrice: any) => {
                  return (
                    isMatchedAvailability(chefPrice, charterDate) &&
                    chefPrice.applicableTime &&
                    minimumChefRequiredCharterHourRuleFound
                  );
                });

                serializedCaterings.push({
                  isRelated: true,
                  id: relatedCatering?.id || 0,
                  // parentIds: cateringMenu?.related?.length ? cateringMenu?.related?.map((e: any) => e.menuItems?.map((e: any) => e.id)) : [],
                  documentId: relatedCatering?.documentId || "",
                  menuName: relatedCatering?.menuName || "",
                  menuStatus: relatedCatering?.menuStatus || "",
                  pricingModel: relatedCatering?.pricingModel || "",
                  chefRequired: relatedCatering?.chefRequired || false,
                  chefPrice: chefPriceFound || null,
                  requireOneChef: relatedCatering?.requireOneChef || 0,
                  requireTwoChef: relatedCatering?.requireTwoChef || 0,
                  staff: relatedCatering?.staff || null,
                  staffPrice: relatedCatering?.pricePerHour || 0,
                  qtyOrSpendingRule: relatedCatering?.qtyOrSpendingRule?.length
                    ? relatedCatering?.qtyOrSpendingRule?.filter(
                        (rule: any) =>
                          rule.applicableTime && isMatchedAvailability(rule, charterDate)
                      )
                    : null,
                  isSpendingRuleAllowAdditionalSelection: _isSpendingRuleAllowAdditionalSelection,
                  extraFee: relatedCatering?.extraFee || 0,
                  deliveryFee: relatedCatering?.deliveryFee || 0,
                  deliveryFeeOffer: relatedCatering?.deliveryFeeOffer || 0,
                  minQuantity: minRelatedMenuItemQuantity,
                  minSubTotal: minRelatedMenuItemSubTotal,
                  maxQuantity: relatedCatering.fixedNumberGuess ? guestAmount : 999,
                  isSelected,
                  events: relatedCatering.events || [],
                  additionalFee: {
                    minQuantity: relatedCatering?.minimumQuantity || 0,
                    maxQuantity: relatedCatering?.maximumQuantity || 0,
                    percentage: relatedCatering?.percentageCharge || 0,
                    value: 0,
                  },
                  menuItem: {
                    id: relatedMenuItem?.id || 0,
                    name: relatedMenuItem?.name || "",
                    description: relatedMenuItem?.description || "",
                    price: relatedMenuItem?.price || 0,
                    uuid: relatedMenuItem?.uuid || "",
                    fixedNumberGuess: relatedMenuItem?.fixedNumberGuess || false,
                    type: relatedMenuItem?.type || "",
                    minimumQtyValue: isHasRelatedMenuItemSpendingRule
                      ? Number(relatedMenuItem?.minimumQtyValue)
                      : 0,
                    spendingRuleValue: isHasRelatedMenuItemSpendingRule
                      ? Number(relatedMenuItem?.spendingRuleValue)
                      : 0,
                    applicableTime: relatedMenuItem?.applicableTime || false,
                    days: (relatedMenuItem?.days || "") as any,
                    months: (relatedMenuItem?.months || "") as any,
                    image: (relatedMenuItem?.image || "") as any,
                    subItems: (relatedMenuItem?.subItems || []) as any,
                  },
                  order: relatedCatering.events?.length ? 1 : 0,
                } as any);

                serializedCaterings.push(
                  ...children.map((child) => ({
                    ...child,
                    parentId: relatedCatering?.id + "_" + relatedMenuItem?.id || 0,
                  }))
                );
              });
            });
          }
        }
      });
    });

    // Filter to keep only isRelated = true when menuItem.id is duplicated
    const filteredCaterings = serializedCaterings.filter((catering, index, array) => {
      // Skip children in filtering
      if ((catering as any).isChild) {
        (catering as any).id = catering.parentId;
        return true;
      }

      const currentMenuItemId = catering.menuItem?.id;

      // Find all items with same menuItem.id (excluding children)
      const duplicates = array.filter(
        (item) => !(item as any).isChild && item.menuItem?.id === currentMenuItemId
      );

      // If there are duplicates, only keep the one with isRelated = true
      if (duplicates.length > 1) {
        return (catering as any).isRelated === true;
      }

      // If no duplicates, keep the item
      return true;
    });

    return filteredCaterings as ZFabService[];
  }
}
