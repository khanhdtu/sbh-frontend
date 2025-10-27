import { z } from "zod";

export const baseMenuConfigSchema = z.object({
  id: z.string({
    message: "Menu Item ID is required",
  }),
  configType: z.enum(["Availability", "Rule"]).default("Availability").optional(),
  day: z.string({ message: "Day is required" }),
  month: z.string({ message: "Month is required" }),
  minimumQty: z
    .number({
      message: "minimum Qty value is required",
    })
    .min(0, { message: "Minimum Qty value must be non-negative" })
    .optional(),
  minimumSpending: z
    .number({
      message: "Minimum Spending value is required",
    })
    .min(0, { message: "Minimum Spending value must be non-negative" })
    .optional(),
  ruleType: z.enum(["QTY", "SPENDING"]).default("QTY").optional(),
  documentId: z.string().optional(),
});

export type BaseMenuConfig = z.infer<typeof baseMenuConfigSchema>;
