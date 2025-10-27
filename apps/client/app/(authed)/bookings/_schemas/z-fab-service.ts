import { any, array, boolean, number, object, string, z } from "zod";

export const zFabService = object({
  id: number(),
  documentId: string(),
  name: string(),
  menuName: string(),
  menuStatus: string(),
  pricingModel: string(),
  chefRequired: boolean().optional(),
  requireOneChef: number().optional(),
  requireTwoChef: number().optional(),
  minQuantity: number().optional(),
  guestAmount: number().optional(),
  minSubTotal: number().optional(),
  subTotal: number().optional(),
  quantity: number().optional(),
  maxQuantity: number().optional(),
  deliveryFee: number().optional(),
  deliveryFeeOffer: number().optional(),
  staffPrice: number().optional(),
  price: number().optional(),
  priceType: string().optional(),
  newPrice: number().optional(),
  newPriceType: string().optional(),
  eventPrice: number().optional(),
  eventPriceType: string().optional(),
  eventPriceByText: string().optional(),
  chefPrice: object({
    id: number().optional(),
    documentId: string().optional(),
    price: number().optional(),
    applicableTime: boolean().optional(),
  }).optional(),
  staffRequired: boolean().optional(),
  qtyOrSpendingRule: z
    .object({
      id: number().optional(),
      type: string().optional(),
      minimumQtyValue: number().optional(),
      spendingRuleValue: number().optional(),
      applicableTime: boolean().optional(),
      days: any().optional(),
      months: any().optional(),
    })
    .optional(),
  menuAvailability: array(
    object({
      day: string().optional(),
      month: string().optional(),
    })
  ).optional(),
  events: array(
    z.object({
      id: number().optional(),
      documentId: string().optional(),
      name: string().optional(),
      type: string().optional(),
      datetimes: array(
        z.object({
          startDate: string().optional(),
          endDate: string().optional(),
        })
      ).optional(),
    })
  ).optional(),
  menuItem: object({
    id: number(),
    name: string().optional(),
    description: string().optional(),
    price: number().optional(),
    uuid: string().optional(),
    fixedNumberGuess: boolean().optional(),
    isSelected: boolean().optional(),
    type: string().optional(),
    minimumQtyValue: number().optional(),
    spendingRuleValue: number().optional(),
    applicableTime: boolean().optional(),
    days: any().optional(),
    months: any().optional(),
    image: any().optional(),
    subItems: array(
      object({
        id: number().optional(),
        limitNoOfItems: number().optional(),
        additionalSelection: boolean().optional(),
        fixedNumberGuess: boolean().optional(),
        isSelected: boolean().optional(),
        subCateringMenu: object({
          id: number().optional(),
          menuName: string().optional(),
          price: number().optional(),
          image: object({
            url: string().optional(),
          }).optional(),
          fixedNumberGuess: boolean().optional(),
          documentId: string().optional(),
          menuItems: array(
            object({
              id: number().optional(),
              name: string().optional(),
              description: string().optional(),
              image: object({
                url: string().optional(),
              }).optional(),
              fixedNumberGuess: boolean().optional(),
              uuid: string().optional(),
              isSelected: boolean().optional(),
            })
          ).optional(),
        }).optional(),
      })
    ).optional(),
  }),
  additionalFee: object({
    minQuantity: number().optional(),
    maxQuantity: number().optional(),
    percentage: number().optional(),
    value: number().optional(),
  }).optional(),
  extraFee: number().optional(),
  isSpendingRuleAllowAdditionalSelection: boolean().optional(),
  staff: object({
    id: number().optional(),
    name: string().optional(),
    serviceName: string().optional(),
    price: number().optional(),
    priceType: string().optional(),
    time: number().optional(),
    additionalHourRate: number().optional(),
    isActive: boolean().optional(),
    key: string().optional(),
    documentId: string().optional(),
  }).optional(),
  addedSubTotalCatering: number().optional(),
  addedTotalExtraFee: number().optional(),
  parentIds: array(number()).optional(),
  childId: number().optional(),
  related: array(z.any()).optional(),
  isSelected: boolean().optional(),
  parentId: number().optional(),
  order: number().optional(),
});

export type ZFabService = z.infer<typeof zFabService>;
