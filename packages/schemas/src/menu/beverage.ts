import { z } from "zod";

export const menuBeverageStatusSchema = z.enum(["ACTIVATED", "DEACTIVATED"]);
export type MenuBeverageStatus = z.infer<typeof menuBeverageStatusSchema>;
export const beverageSchema = z.object({
  id: z.number(),
  documentId: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
  publishedAt: z.date(),
  description: z.string().optional(),
  price: z.number().optional(),
  rule: z
    .object({
      min: z.number(),
      max: z.number(),
      price: z.number(),
      quantity: z.number(),
    })
    .optional(),
  menuName: z
    .string({
      message: "Menu Name is required",
    })
    .nonempty({
      message: "Menu Name cannot be empty",
    })
    .max(100, { message: "Menu name must be less than 100 characters" })
    .refine((val) => val.trim().length > 0, {
      message: "Menu name cannot be empty or only spaces",
    }),
  menuStatus: z.enum(["ACTIVATED", "DEACTIVATED"]),
  menuItems: z.array(
    z.object({
      name: z.string({ message: "itemName is required for menu item" }),
      description: z.string({ message: "description is required for menu item" }),
      price: z.number({
        message: "pricePerPersonPerHouris required for menu item",
      }),
      uuid: z.string().optional(),
    })
  ),
});

export type Beverage = z.infer<typeof beverageSchema>;
