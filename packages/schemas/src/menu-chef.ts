import { z } from "zod";

export const baseMenuChefSchema = z.object({
  id: z.string({
    message: "Menu Item ID is required",
  }),
  day: z.string({ message: "Day is required" }),
  month: z.string({ message: "Month is required" }),
  requires1Chef: z
    .number({
      message: "requires1Chef value is required",
    })
    .min(0, { message: "requires1Chef value must be non-negative" })
    .optional(),
  requires2Chef: z
    .number({
      message: "requires1Chef value is required",
    })
    .min(0, { message: "requires1Chef value must be non-negative" })
    .optional(),
  minHour: z
    .number({
      message: "minHour Spending value is required",
    })
    .min(0, { message: "minHour value must be non-negative" })
    .optional(),
  pricePerHour: z
    .number({
      message: "pricePerHour Spending value is required",
    })
    .min(0, { message: "pricePerHour Spending value must be non-negative" })
    .optional(),
  documentId: z.string().optional(),
});

export type BaseMenuChef = z.infer<typeof baseMenuChefSchema>;
