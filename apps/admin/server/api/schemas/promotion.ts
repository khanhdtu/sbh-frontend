import { vesselOptionSchema } from "@workspace/schemas/content/content";
import { paginationSchema, promotionStatusSchema, sortSchema } from "@workspace/schemas/pagination";
import { promotionSchema } from "@workspace/schemas/promotion";
import { z } from "zod";

// 👉 Query schema
export const queryPromotionSchema = z.object({
  pagination: paginationSchema,
  sort: sortSchema.optional(),
  filters: z.object({
    promotion_name: z.string().optional(),
    promotion_status: promotionStatusSchema.optional(),
  }),
});
export type QueryPromotion = z.infer<typeof queryPromotionSchema>;

// 👉 Get by ID
export const getPromotionByIdSchema = promotionSchema.pick({ documentId: true });
export type GetPromotionById = z.infer<typeof getPromotionByIdSchema>;

// 👉 Create
export const createPromotionSchema = promotionSchema
  .pick({
    promotion_name: true,
    promotion_status: true,
    discount_type: true,
    discount_value: true,
    start_date: true,
    end_date: true,
  })
  .extend({
    vessel: z.array(vesselOptionSchema).min(1, {
      message: "At least one vessel is required",
    }),
  });
export type CreatePromotion = z.infer<typeof createPromotionSchema>;

// 👉 Update
export const updatePromotionSchema = promotionSchema
  .pick({
    documentId: true,
    promotion_name: true,
    promotion_status: true,
    discount_type: true,
    discount_value: true,
    start_date: true,
    end_date: true,
  })
  .extend({
    vessel: z.array(vesselOptionSchema).min(1, {
      message: "At least one vessel is required",
    }),
  });
export type UpdatePromotion = z.infer<typeof updatePromotionSchema>;

// Update status only
export const updatePromotionStatusSchema = promotionSchema.pick({
  documentId: true,
  promotion_status: true,
});
export type UpdatePromotionStatus = z.infer<typeof updatePromotionStatusSchema>;

// Delete
export const deletePromotionSchema = promotionSchema.pick({ documentId: true });
export type DeletePromotion = z.infer<typeof deletePromotionSchema>;
