import { beverageSchema, menuBeverageStatusSchema } from "@workspace/schemas/menu/beverage";
import { paginationSchema, sortSchema } from "@workspace/schemas/menus-beverage";
import { z } from "zod";

export const queryMenuBeverageSchema = z.object({
  pagination: paginationSchema,
  sort: sortSchema.optional(),
  filters: z.object({
    menuName: z.string().optional(),
    menuStatus: menuBeverageStatusSchema.optional(),
  }),
});
export type QueryMenuBeverage = z.infer<typeof queryMenuBeverageSchema>;

export const getMenuBeverageByIdSchema = beverageSchema.pick({ documentId: true });
export type GetMenuBeverageById = z.infer<typeof getMenuBeverageByIdSchema>;

// Create
export const CreateMenuBeverageSchema = beverageSchema.pick({
  menuName: true,
  menuStatus: true,
  menuItems: true,
});

export type CreateMenuBeverage = z.infer<typeof CreateMenuBeverageSchema>;

// Update
export const UpdateMenuBeverageSchema = beverageSchema.pick({
  documentId: true,
  menuName: true,
  menuStatus: true,
  menuItems: true,
});

export type UpdateMenuBeverage = z.infer<typeof UpdateMenuBeverageSchema>;

// Update status only
export const updateMenuBeverageStatusSchema = beverageSchema.pick({
  documentId: true,
  menuStatus: true,
});
export type UpdateMenuBeverageStatus = z.infer<typeof updateMenuBeverageStatusSchema>;

// Delete
export const deleteMenuBeverageSchema = beverageSchema.pick({ documentId: true });
export type DeleteMenuBeverage = z.infer<typeof deleteMenuBeverageSchema>;

export const resendInvitationSchema = beverageSchema.pick({ documentId: true });
