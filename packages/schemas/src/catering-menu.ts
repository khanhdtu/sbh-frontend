import { z } from "zod";

import { eventHolidaySchema } from "./event-holiday";
import { mediaSchema } from "./media";
import { staffOptionSchema } from "./staff";

export const menuAvailabilitySchema = z.object({
  id: z.number().optional(),
  days: z.string(),
  months: z.string(),
});

export const qtyOrSpendingRuleSchema = z.object({
  id: z.number().optional(),
  type: z.enum(["MINIMUM_QTY", "SPENDING_RULE"]),
  minimumQtyValue: z.number().nullable().optional(),
  spendingRuleValue: z.number().nullable().optional(),
  applicableTime: z.boolean(),
  days: z.string(),
  months: z.string(),
});

export const subMenuItems = z.object({
  name: z.string().optional(),
  description: z.string().optional(),
  uuid: z.string().optional(),
});

export const subMenuSchema = z.object({
  id: z.number().optional(),
  documentId: z.string().optional(),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
  publishedAt: z.string().datetime().optional(),
  menuName: z.string().optional(),
  price: z.number().optional(),
  menuStatus: z.enum(["ACTIVATED", "DEACTIVATED"]).optional(),
  menuItems: z.array(subMenuItems).optional(),
  isSelected: z.boolean().optional(),
});

export const subItemSchema = z.object({
  id: z.number().optional(),
  limitNoOfItems: z.number().nullable().optional(),
  additionalSelection: z.boolean(),
  uuid: z.string().optional(),
  subCateringMenu: subMenuSchema.optional(),
  isSelected: z.boolean().optional(),
});

export const menuItemSchema = z.object({
  id: z.number().optional(),
  name: z.string(),
  description: z.string(),
  price: z.number(),
  subItems: z.array(subItemSchema).optional(),
  image: mediaSchema.optional(),
  uuid: z.string().optional(),
  fixedNumberGuess: z.boolean().optional(),
  type: z.enum(["MINIMUM_QTY", "SPENDING_RULE"]),
  minimumQtyValue: z.string().optional(),
  spendingRuleValue: z.string().optional(),
  applicableTime: z.boolean(),
  days: z.array(z.string()),
  months: z.array(z.string()),
  isSelected: z.boolean().optional(),
});

export const charterHourRuleSchema = z.object({
  id: z.number().optional(),
  minimumHour: z.number(),
  applicableTime: z.boolean(),
  days: z.string(),
  months: z.string(),
});

export const chefPriceSchema = z.object({
  id: z.number().optional(),
  price: z.number(),
  applicableTime: z.boolean(),
  days: z.string(),
  months: z.string(),
});

export const cateringItemSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().optional(),
});

export const cateringRelatedMenuSchema = z.object({
  id: z.number().optional(),
  menuName: z.string().optional(),
  menuStatus: z.string().optional(),
  menuItems: z.array(cateringItemSchema).optional(),
});

export const cateringMenuSchema = z.object({
  id: z.number().optional(),
  menuId: z.number().optional(),
  parentId: z.string().optional(),
  documentId: z.string().optional(),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
  publishedAt: z.string().datetime().optional(),
  description: z.string().optional(),
  menuName: z.string().optional(),
  menuStatus: z.enum(["ACTIVATED", "DEACTIVATED"]).optional(),
  pricingModel: z.enum(["FLAT_PRICING", "PER_PERSON_PRICING"]).optional(),
  minimumSpendRegulation: z.enum(["NOT_ALLOW_SELECTION", "EXTRA_FEE"]),
  extraFee: z.number().optional(),
  chefRequired: z.boolean(),
  menuAvailability: z.array(menuAvailabilitySchema).optional(),
  qtyOrSpendingRule: z.array(qtyOrSpendingRuleSchema).optional(),
  menuItems: z.array(menuItemSchema).optional(),
  minimumRequiredCharterHourRule: z.array(charterHourRuleSchema).optional(),
  chefPrice: z.array(chefPriceSchema).optional(),
  requireOneChef: z.number(),
  requireTwoChef: z.number(),
  isSelected: z.boolean().optional(),
  rule: z
    .object({
      min: z.number(),
      max: z.number(),
      price: z.number(),
      quantity: z.number(),
    })
    .optional(),
  deliveryFee: z.number().nullable().optional(),
  deliveryFeeOffer: z.number().nullable().optional(),
  chargeAmount: z.number().nullable().optional(),
  staffRequired: z.boolean().optional(),
  pricePerHour: z.number().optional(),
  percentageCharge: z.number().nullable().optional(),
  minimumQuantity: z.number().nullable().optional(),
  maximumQuantity: z.number().nullable().optional(),
  events: z.array(eventHolidaySchema).optional(),
  staff: staffOptionSchema.optional(),
  related: z.array(cateringRelatedMenuSchema).optional(),
  order: z.number().optional(),
});

export type CateringMenu = z.infer<typeof cateringMenuSchema>;

export const cateringMenuStatusSchema = z.enum(["ACTIVATED", "DEACTIVATED"]);

export type CateringMenuStatus = z.infer<typeof cateringMenuStatusSchema>;

//no required, using tab packages-ticket vessel
export const partialCateringMenuSchema = z.object({
  id: z.number().optional(),
  documentId: z.string().optional(),
  menuName: z.string().optional(),
  menuStatus: z.enum(["ACTIVATED", "DEACTIVATED"]).optional(),
  pricingModel: z.enum(["FLAT_PRICING", "PER_PERSON_PRICING"]).optional(),
  chefRequired: z.boolean().optional(),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
  publishedAt: z.string().datetime().optional(),
  requireOneChef: z.number().nullable().optional(),
  requireTwoChef: z.number().nullable().optional(),
  menuAvailability: z.array(menuAvailabilitySchema).optional(),
  qtyOrSpendingRule: z.array(qtyOrSpendingRuleSchema).optional(),
  menuItems: z.array(menuItemSchema).optional(),
  minimumRequiredCharterHourRule: z.array(charterHourRuleSchema).optional(),
  chefPrice: z.array(chefPriceSchema).optional(),
});

export type PartialCateringMenu = z.infer<typeof partialCateringMenuSchema>;
