import { z } from "zod";

export const cateringSubMenuSchema = z.object({
  id: z.string({
    message: "Catering Sub Menu ID is required",
  }),
  menuType: z.enum(["Catering Menu", "Catering Sub-Menu", "Beverage Menu"], {
    message: "Menu Type is required",
  }),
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
  flatPricePerItem: z
    .number({
      message: "Flat Price is required",
    })
    .min(0, {
      message: "Price must be non-negative",
    }),
  menuStatus: z.enum(["ACTIVATED", "DEACTIVATED"]).default("ACTIVATED").optional(),
  menuItems: z
    .array(
      z.object({
        id: z.string({ message: "ID is required for menu item" }),
        itemName: z.string({ message: "Item Name is required for menu item" }),
        description: z.string({ message: "Description is required for menu item" }),
        documentId: z.string({ message: "Document ID is required for menu item" }),
      })
    )
    .min(1, {
      message: "At least one menu item is required",
    }),
  documentId: z.string({
    message: "Document ID is required",
  }),
});

export type CateringSubMenu = z.infer<typeof cateringSubMenuSchema>;
