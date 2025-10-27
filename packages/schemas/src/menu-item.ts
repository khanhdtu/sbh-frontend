import { z } from "zod";

export const baseMenuItemSchema = z.object({
  id: z.string({
    message: "Menu Item ID is required",
  }),
  itemName: z
    .string({
      message: "Item Name is required",
    })
    .nonempty({
      message: "Item Name cannot be empty",
    })
    .max(100, { message: "Item name must be less than 100 characters" })
    .refine((val) => val.trim().length > 0, {
      message: "Item name cannot be empty or only spaces",
    }),
  description: z
    .string({
      message: "Description is required",
    })
    .nonempty({
      message: "Description cannot be empty",
    })
    .max(1000, { message: "Description must be less than 1000 characters" })
    .refine((val) => val.trim().length > 0, {
      message: "Description cannot be empty or only spaces",
    }),
  pricePerPersonPerHour: z
    .number({
      message: "Price is required",
    })
    .min(0, {
      message: "Price must be non-negative",
    }),
  image: z.any(),
  // imageUrl: z.string(),
  documentId: z.string().optional(),
});

export type BaseMenuItem = z.infer<typeof baseMenuItemSchema>;
