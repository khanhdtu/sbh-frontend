import { baseMenuItemSchema } from "@workspace/schemas/menu-item";
import { z } from "zod";

export type MenuItem = z.infer<typeof baseMenuItemSchema>;

export const createMenuItemSchema = baseMenuItemSchema.pick({
  documentId: true,
  itemName: true,
  description: true,
  pricePerPersonPerHour: true,
});

export type CreateMenuItem = z.infer<typeof createMenuItemSchema>;
export const getMenuItemByIdSchema = baseMenuItemSchema.pick({ documentId: true });
export const updateMenuItemSchema = baseMenuItemSchema.pick({
  documentId: true,
  itemName: true,
  description: true,
  pricePerPersonPerHour: true,
});

export type UpdateMenuItem = z.infer<typeof updateMenuItemSchema>;

export const deleteMenuItemSchema = baseMenuItemSchema.pick({
  documentId: true,
});

export type DeleteMenuItem = z.infer<typeof deleteMenuItemSchema>;

// without pricePerPersonPerHour
export type MenuItemWithoutPrice = Omit<MenuItem, "pricePerPersonPerHour">;

export const createMenuItemWithoutPriceSchema = baseMenuItemSchema.omit({
  pricePerPersonPerHour: true,
  id: true,
});
export type CreateMenuItemWithoutPrice = z.infer<typeof createMenuItemWithoutPriceSchema>;

export const updateMenuItemWithoutPriceSchema = baseMenuItemSchema.omit({
  pricePerPersonPerHour: true,
  id: true,
});
export type UpdateMenuItemWithoutPrice = z.infer<typeof updateMenuItemWithoutPriceSchema>;

//image
export const createMenuItemImageSchema = baseMenuItemSchema.pick({
  documentId: true,
  itemName: true,
  description: true,
  pricePerPersonPerHour: true,
  image: true,
});

export type CreateMenuItemWithImage = z.infer<typeof createMenuItemImageSchema>;
export const updateMenuItemImageSchema = baseMenuItemSchema.pick({
  documentId: true,
  itemName: true,
  description: true,
  pricePerPersonPerHour: true,
  image: true,
});

export type UpdateMenuItemWithImage = z.infer<typeof updateMenuItemImageSchema>;
