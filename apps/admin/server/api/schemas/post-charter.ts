import { mediaSchema } from "@workspace/schemas/media";
import { z } from "zod";

// Item schema
export const itemCheckSchema = z.object({
  itemName: z.string().min(1, "Item name is required"),
  quantity: z.number().int().min(1, "Amount must be at least 1"),
  pricePerUnit: z.number().min(0, "Price must be >= 0"),
  attachments: z.array(mediaSchema).optional(),
});

// Main schema
export const postCharterCheckSchema = z.object({
  documentId: z.string().optional(),
  isNoDamage: z.boolean(),
  politeness: z.number().optional(),
  cleanliness: z.number().optional(),
  punctuality: z.number().optional(),
  items: z.array(itemCheckSchema).optional(),
  subTotal: z.number().optional(),
  chartTotalAmount: z.number().nullable().optional(),
  refundAmount: z.number().nullable().optional(),
});

// 👉 Get by ID
export const getPostCharterCheckByIdSchema = postCharterCheckSchema.pick({
  documentId: true,
});
export type GetPostCharterCheckById = z.infer<typeof getPostCharterCheckByIdSchema>;

// 👉 Create
export const createPostCharterCheckSchema = postCharterCheckSchema
  .pick({
    isNoDamage: true,
    politeness: true,
    cleanliness: true,
    punctuality: true,
    items: true,
    subTotal: true,
    chartTotalAmount: true,
    refundAmount: true,
  })
  .extend({
    booking: z.number(),
  });
export type CreatePostCharterCheck = z.infer<typeof createPostCharterCheckSchema>;

// 👉 Update
export const updatePostCharterCheckSchema = postCharterCheckSchema.pick({
  documentId: true,
  isNoDamage: true,
  politeness: true,
  cleanliness: true,
  punctuality: true,
  items: true,
  subTotal: true,
  chartTotalAmount: true,
  refundAmount: true,
});
export type UpdatePostCharterCheck = z.infer<typeof updatePostCharterCheckSchema>;

// 👉 Delete
export const deletePostCharterCheckSchema = postCharterCheckSchema.pick({
  documentId: true,
});
export type DeletePostCharterCheck = z.infer<typeof deletePostCharterCheckSchema>;
