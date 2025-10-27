import { z } from "zod";

const subItemSchema = z.object({
  id: z.number(),
  limitNoOfItems: z.number(),
  additionalSelection: z.boolean(),
});

const menuItemSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string(),
  price: z.number(),
  subItems: z.array(subItemSchema),
});

const availabilitySchema = z.object({
  id: z.number(),
  days: z.string(),
  months: z.string(),
});

const qtyOrSpendingRuleSchema = z.object({
  id: z.number(),
  type: z.enum(["MINIMUM_QTY", "SPENDING_RULE"]),
  minimumQtyValue: z.number().nullable(),
  spendingRuleValue: z.number().nullable(),
  applicableTime: z.boolean(),
  days: z.string(),
  months: z.string(),
});

const charterHourRuleSchema = z.object({
  id: z.number(),
  minimumHour: z.number(),
  applicableTime: z.boolean(),
  days: z.string(),
  months: z.string(),
});

const chefPriceSchema = z.object({
  id: z.number(),
  price: z.number(),
  applicableTime: z.boolean(),
  days: z.string(),
  months: z.string(),
});

export const cateringMenuSchema = z.object({
  id: z.number(),
  documentId: z.string(),
  menuName: z.string(),
  menuStatus: z.enum(["ACTIVATED", "DEACTIVATED"]),
  pricingModel: z.enum(["FLAT_PRICING", "PER_PERSON_PRICING"]),
  chefRequired: z.boolean(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  publishedAt: z.string().datetime(),
  requireOneChef: z.number(),
  requireTwoChef: z.number(),
  menuAvailability: z.array(availabilitySchema),
  qtyOrSpendingRule: z.array(qtyOrSpendingRuleSchema),
  menuItems: z.array(menuItemSchema),
  minimumRequiredCharterHourRule: z.array(charterHourRuleSchema),
  chefPrice: z.array(chefPriceSchema),
});

export type CateringMenu = z.infer<typeof cateringMenuSchema>;
