import { z } from "zod";

import { mediaSchema } from "./media";

// Component booking.item-check
export const itemCheckSchema = z.object({
  itemName: z.string().min(1, "Item name is required"),
  quantity: z.number().int().min(1, "Amount must be at least 1"),
  pricePerUnit: z.number().min(0, "Price must be >= 0"),
  attachments: z.array(mediaSchema).optional(),
});

export const postCharterCheckSchema = z.object({
  documentId: z.string().optional(),
  isNoDamage: z.boolean(),
  politeness: z.number().optional(),
  cleanliness: z.number().optional(),
  punctuality: z.number().optional(),
  items: z.array(itemCheckSchema).optional(),
  subTotal: z.number().optional(),
  refundAmount: z.number().nullable().optional(),
  chartTotalAmount: z.number().nullable().optional(),
});

export type PostCharterCheck = z.infer<typeof postCharterCheckSchema>;

// ========== CREATE ==========
export const createPostCharterCheckSchema = postCharterCheckSchema.pick({
  isNoDamage: true,
  politeness: true,
  cleanliness: true,
  punctuality: true,
  items: true,
  refundAmount: true,
  chartTotalAmount: true,
  subTotal: true,
});

export type CreatePostCharterCheck = z.infer<typeof createPostCharterCheckSchema>;

// ========== UPDATE ==========
export const updatePostCharterCheckSchema = postCharterCheckSchema.pick({
  documentId: true,
  isNoDamage: true,
  politeness: true,
  cleanliness: true,
  punctuality: true,
  items: true,
  refundAmount: true,
  chartTotalAmount: true,
  subTotal: true,
});

export type UpdatePostCharterCheck = z.infer<typeof updatePostCharterCheckSchema>;
