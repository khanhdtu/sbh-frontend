import { menuItemFormSchema } from "@admin/app/(authed)/menus/catering/schemas-client";
import { cateringMenuSchema, cateringMenuStatusSchema } from "@workspace/schemas/catering-menu";
import { eventOptionSchema } from "@workspace/schemas/catering-menu";
import { paginationSchema } from "@workspace/schemas/pagination";
import { sortSchema } from "@workspace/schemas/sort";
import { z } from "zod";

export const queryCateringMenuSchema = z.object({
  pagination: paginationSchema,
  sort: sortSchema.optional(),
  filters: z.object({
    menuName: z.string().optional(),
    menuStatus: cateringMenuStatusSchema.optional(),
  }),
});
export type QueryCateringMenu = z.infer<typeof queryCateringMenuSchema>;

// Get by ID
export const getCateringMenuByIdSchema = cateringMenuSchema.pick({ documentId: true });
export type GetCateringMenuById = z.infer<typeof getCateringMenuByIdSchema>;

// Create
export const createCateringMenuSchema = cateringMenuSchema.extend({
  requireOneChef: z.number().nullable(),
  requireTwoChef: z.number().nullable(),
  menuItems: z.array(menuItemFormSchema),
  events: z.array(eventOptionSchema).optional(),
});
export type CreateMenuCatering = z.infer<typeof createCateringMenuSchema>;

// Update
export const updateCateringMenuSchema = cateringMenuSchema.extend({
  requireOneChef: z.number().nullable(),
  requireTwoChef: z.number().nullable(),
  menuItems: z.array(menuItemFormSchema),
  events: z.array(eventOptionSchema).optional(),
});
export type UpdateCateringMenu = z.infer<typeof updateCateringMenuSchema>;

// Update status
export const updateCateringMenuStatusSchema = cateringMenuSchema.pick({
  documentId: true,
  menuStatus: true,
});
export type UpdateCateringMenuStatus = z.infer<typeof updateCateringMenuStatusSchema>;

// Delete
export const deleteCateringMenuSchema = cateringMenuSchema.pick({ documentId: true });
export type DeleteCateringMenu = z.infer<typeof deleteCateringMenuSchema>;

export const resendInvitationSchema = cateringMenuSchema.pick({ documentId: true });
