import { foodAndBeverageSchema } from "@workspace/schemas/pagination";
import { z } from "zod";

export type FoodAndBeverage = z.infer<typeof foodAndBeverageSchema>;

export const foodAndBeverageFormSchema = foodAndBeverageSchema.pick({
  cateringServicesAvailable: true,
  byoCateringAllowed: true,
  cateringMenus: true,
  cateringRequiresPreLoad: true,
  cateringAvailability: true,
  beveragePackagesAvailable: true,
  byoBeveragesAllowed: true,
  beverageMenus: true,
  beverageRequiresPreLoad: true,
  beverageAvailability: true,
  minimumSpendCatering: true,
});

export type CreateFoodAndBeverage = z.infer<typeof foodAndBeverageFormSchema>;

export const updateFoodAndBeverageSchema = foodAndBeverageFormSchema.partial();

export type UpdateFoodAndBeverage = z.infer<typeof updateFoodAndBeverageSchema>;
