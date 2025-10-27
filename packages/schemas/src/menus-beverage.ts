import { z } from "zod";

export const menuBeverageSchema = z.object({
  id: z.string({
    message: "Beverage Menu ID is required",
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
    .max(100, { message: "Menu name must be less than 100 characters" }),
  menuStatus: z.enum(["ACTIVATED", "DEACTIVATED"]).default("ACTIVATED").optional(),
  menu_items: z
    .array(
      z.object({
        id: z.string({ message: "ID is required for menu item" }),
        itemName: z.string({ message: "itemName is required for menu item" }),
        description: z.string({ message: "description is required for menu item" }),
        pricePerPersonPerHour: z.number({
          message: "pricePerPersonPerHouris required for menu item",
        }),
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

export type MenuBeverage = z.infer<typeof menuBeverageSchema>;
