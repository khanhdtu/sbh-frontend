import { z } from "zod";

export const cateringSubMenuStatusSchema = z.enum(["ACTIVATED", "DEACTIVATED"]);
export type CateringSubMenuStatus = z.infer<typeof cateringSubMenuStatusSchema>;

export const subCateringSchema = z.object({
  id: z.number(),
  documentId: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
  publishedAt: z.date(),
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
      uuid: z.string().optional(),
    })
  ),
  price: z
    .number({
      message: "Flat Price is required",
    })
    .min(0, {
      message: "Price must be non-negative",
    })
    .refine((val) => val.toString().replace(".", "").length <= 10, {
      message: "Price must not exceed 10 digits",
    })
    .nullable(),
});

export type SubCatering = z.infer<typeof subCateringSchema>;
