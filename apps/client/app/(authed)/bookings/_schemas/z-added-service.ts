import { promotionSchema } from "@workspace/schemas/promotion";
import { z } from "zod";

export const zAddedService = z.object({
  id: z.any().optional(),
  ids: z.string().optional(),
  extraId: z.number().optional(),
  menuId: z.number().optional(),
  clientId: z.number().optional(),
  documentId: z.string().optional(),
  key: z.string().optional(),
  name: z.string().optional(),
  type: z.string().optional(),
  serviceType: z.string().optional(),
  serviceId: z.string().optional(),
  serviceName: z.string().optional(),
  extra_name: z.string().optional(),
  menuName: z.string().optional(),
  description: z.string().optional(),
  price: z.number().optional(),
  staffPrice: z.number().optional(),
  newPrice: z.number().optional(),
  priceType: z.string().optional(),
  newPriceType: z.string().optional(),
  eventPrice: z.number().optional(),
  eventPriceType: z.string().optional(),
  priceByText: z.string().optional(),
  newPriceByText: z.string().optional(),
  eventPriceByText: z.string().optional(),
  quantity: z.number().optional(),
  minQuantity: z.number().optional(),
  maxQuantity: z.number().optional(),
  subTotal: z.number().optional(),
  minSubTotal: z.number().optional(),
  isAllowedEdit: z.boolean().optional(),
  isAllowedEditQuantity: z.boolean().optional(),
  isRequired: z.boolean().optional(),
  isSelected: z.boolean().optional(),
  additionalHourRate: z.number().optional(),
  time: z.number().optional(),
  staffAmount: z.number().optional(),
  guestAmount: z.number().optional(),
  // Additional fields for specific service types
  days: z.string().optional(),
  months: z.string().optional(),
  minCharter: z.number().optional(),
  maxCharter: z.number().optional(),
  minGuest: z.number().optional(),
  maxGuest: z.number().optional(),
  fixedNumberGuess: z.boolean().optional(),
  pricePerHour: z.number().optional(),
  evening: z.boolean().optional(),
  duration: z.number().optional(),
  minDuration: z.number().optional(),
  maxDuration: z.number().optional(),
  order: z.number().optional(),
  status: z.string().optional(),
  deliveryFee: z.number().optional(),
  deliveryFeeValue: z.number().optional(),
  additionalFeeValue: z.number().optional(),
  promotion: promotionSchema.optional(),
  providers: z
    .array(
      z.object({
        id: z.number(),
        documentId: z.string(),
        email: z.string(),
        phone: z.string(),
        username: z.string(),
        name: z.string(),
      })
    )
    .optional(),
  extraSurchargeRules: z.array(z.any()).optional(),
});

export const zAddedBeverageService = zAddedService.extend({
  menuName: z.string().optional(),
  menuDescription: z.string().optional(),
  fixedNumberGuess: z.boolean().optional(),
  menuItem: z
    .object({
      id: z.number(),
      name: z.string(),
      price: z.number(),
      priceType: z.string(),
      isSelected: z.boolean().optional(),
    })
    .optional(),
  menuItems: z
    .array(
      z.object({
        id: z.number(),
        name: z.string(),
        price: z.number(),
        priceType: z.string(),
        isSelected: z.boolean().optional(),
      })
    )
    .optional(),
});

export type ZAddedService = z.infer<typeof zAddedService>;
export type ZAddedBeverageService = z.infer<typeof zAddedBeverageService>;
