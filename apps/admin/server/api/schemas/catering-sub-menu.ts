import { paginationSchema, sortSchema } from "@workspace/schemas/catering-sub-menu";
import { cateringSubMenuStatusSchema, subCateringSchema } from "@workspace/schemas/menu/beverage";
import { z } from "zod";

export const queryMenuCateringSubmenuSchema = z.object({
  pagination: paginationSchema,
  sort: sortSchema.optional(),
  filters: z.object({
    menuName: z.string().optional(),
    menuStatus: cateringSubMenuStatusSchema.optional(),
  }),
});
export type QueryMenuCateringSubmenu = z.infer<typeof queryMenuCateringSubmenuSchema>;

export const getMenuCateringSubmenuByIdSchema = subCateringSchema.pick({ documentId: true });
export type GetMenuCateringSubmenuById = z.infer<typeof getMenuCateringSubmenuByIdSchema>;

// Create
export const CreateMenuCateringSubmenuSchema = subCateringSchema.pick({
  menuName: true,
  menuStatus: true,
  menuItems: true,
  price: true,
});

export type CreateMenuCateringSubmenu = z.infer<typeof CreateMenuCateringSubmenuSchema>;

// Update
export const UpdateMenuCateringSubmenuSchema = subCateringSchema.pick({
  documentId: true,
  menuName: true,
  menuStatus: true,
  menuItems: true,
  price: true,
});

export type UpdateMenuCateringSubmenu = z.infer<typeof UpdateMenuCateringSubmenuSchema>;

// Update status only
export const updateMenuCateringSubmenuStatusSchema = subCateringSchema.pick({
  documentId: true,
  menuStatus: true,
});
export type UpdateMenuCateringSubmenuStatus = z.infer<typeof updateMenuCateringSubmenuStatusSchema>;

// Delete
export const deleteMenuCateringSubmenuSchema = subCateringSchema.pick({ documentId: true });
export type DeleteMenuCateringSubmenu = z.infer<typeof deleteMenuCateringSubmenuSchema>;

export const resendInvitationSchema = subCateringSchema.pick({ documentId: true });
