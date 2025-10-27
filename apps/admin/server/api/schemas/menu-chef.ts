import { baseMenuChefSchema } from "@workspace/schemas/menu-chef";
import { z } from "zod";

export type MenuChef = z.infer<typeof baseMenuChefSchema>;

export const deleteMenuChefSchema = baseMenuChefSchema.pick({
  documentId: true,
});

export type DeleteMenuChef = z.infer<typeof deleteMenuChefSchema>;
export const getMenuChefByIdSchema = baseMenuChefSchema.pick({ documentId: true });

// Minimum required charter
export const createMinimumRequiredCharter = baseMenuChefSchema.omit({
  requires1Chef: true,
  requires2Chef: true,
  pricePerHour: true,
  id: true,
});

export type CreateMinimumRequiredCharter = z.infer<typeof createMinimumRequiredCharter>;

export const updateMinimumRequiredCharter = baseMenuChefSchema.omit({
  requires1Chef: true,
  requires2Chef: true,
  pricePerHour: true,
  id: true,
});

export type UpdateMinimumRequiredCharter = z.infer<typeof updateMinimumRequiredCharter>;

// Chef Price
export const createChefPrice = baseMenuChefSchema.omit({
  requires1Chef: true,
  requires2Chef: true,
  minHour: true,
  id: true,
});

export type CreateChefPrice = z.infer<typeof createChefPrice>;

export const updateChefPrice = baseMenuChefSchema.omit({
  requires1Chef: true,
  requires2Chef: true,
  minHour: true,
  id: true,
});

export type UpdateChefPrice = z.infer<typeof updateChefPrice>;

// Chef requirement
export const createChefRequirement = baseMenuChefSchema.omit({
  minHour: true,
  pricePerHour: true,
  day: true,
  month: true,
  id: true,
});
export type CreateChefRequirement = z.infer<typeof createChefRequirement>;

export const updateChefRequirement = baseMenuChefSchema.omit({
  minHour: true,
  pricePerHour: true,
  day: true,
  month: true,
  id: true,
});
export type UpdateChefRequirement = z.infer<typeof updateChefRequirement>;
