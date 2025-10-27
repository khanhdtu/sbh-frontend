import { z } from "zod";

import { vesselOptionSchema } from "./vessel/vessel";

export const promotionStatusSchema = z.enum(["activated", "deactivated", "pending", "expired"]);

// Promotion Schema
export const promotionSchema = z.object({
  id: z.string({
    message: "Promotion ID is required",
  }),
  promotion_name: z
    .string({ message: "Promotion name is required" })
    .nonempty({ message: "Promotion name is required" })
    .max(100, { message: "Promotion name must be less than 100 characters" })
    .refine((val) => val.trim().length > 0, {
      message: "Promotion name cannot be empty or only spaces",
    }),
  discount_type: z
    .enum(["Percentage Reduction", "New Price"], {
      message: "Discount type is required",
    })
    .default("New Price"),
  discount_value: z
    .number({
      message: "Discount value is required",
    })
    .min(0, { message: "Discount value must be non-negative" }),
  start_date: z.date({
    message: "Start date value is required",
  }),
  end_date: z.date({
    message: "End date value is required",
  }),
  vessel: z.array(vesselOptionSchema).optional(),
  promotion_status: z
    .enum(["activated", "deactivated", "pending", "expired"])
    .default("activated")
    .optional(),
  documentId: z.string({
    message: "Document ID is required",
  }),
});

export type Promotion = z.infer<typeof promotionSchema>;
