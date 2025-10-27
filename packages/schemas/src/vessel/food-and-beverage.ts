import { z } from "zod";

import { partialCateringMenuSchema } from "../catering-menu";

export enum PriceTypeFb {
  FlatPrice = "FLAT_PRICE",
  PerHour = "PER_HOUR",
  PerGuest = "PER_GUEST",
}

export const priceTypeSchemaFb = z.nativeEnum(PriceTypeFb, {
  message: "Price type is required",
});

// Helper để normalize string/JSON string về array<string>
const normalizeStringArray = z
  .any()
  .transform((val) => {
    if (Array.isArray(val)) return val;
    if (typeof val === "string") {
      try {
        const parsed = JSON.parse(val);
        return Array.isArray(parsed) ? parsed : [val];
      } catch {
        return [val];
      }
    }
    return [];
  })
  .pipe(z.array(z.string()));

export const foodAndBeverageSchema = z.object({
  id: z.number(),
  documentId: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
  publishedAt: z.date(),

  cateringServicesAvailable: z.boolean(),
  byoCateringAllowed: z.boolean(),
  cateringRequiresPreLoad: z.boolean(),
  minimumSpendCatering: z.number().min(0).optional(),
  cateringMenus: z.array(
    z.object({
      id: z.number(),
      cateringMenu: partialCateringMenuSchema,
    })
  ),

  cateringAvailability: z.array(
    z.object({
      id: z.number(),
      min: z.number(),
      max: z.number(),
      days: normalizeStringArray,
      months: normalizeStringArray,
      price: z.number(),
      description: z.string(),
      priceType: z.enum(["FLAT_PRICE", "PER_HOUR", "PER_GUEST"]).default("FLAT_PRICE"),
      startTime: z.number().optional(),
      endTime: z.number().optional(),
    })
  ),

  beveragePackagesAvailable: z.boolean(),
  byoBeveragesAllowed: z.boolean(),

  beverageMenus: z.array(
    z.object({
      id: z.number(),
      menuName: z.string(),
      menuItems: z.array(
        z.object({
          id: z.number(),
          name: z.string(),
          description: z.string(),
          price: z.number(),
          uuid: z.string().optional(),
        })
      ),
    })
  ),

  beverageRequiresPreLoad: z.boolean(),

  beverageAvailability: z.array(
    z.object({
      id: z.number(),
      min: z.number(),
      max: z.number(),
      days: normalizeStringArray,
      months: normalizeStringArray,
      price: z.number(),
      description: z.string(),
      priceType: z.enum(["FLAT_PRICE", "PER_HOUR", "PER_GUEST"]).default("FLAT_PRICE"),
      startTime: z.number().optional(),
      endTime: z.number().optional(),
    })
  ),
});

export type FoodAndBeverage = z.infer<typeof foodAndBeverageSchema>;
