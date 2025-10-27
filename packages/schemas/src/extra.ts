import { z } from "zod";

import { extraEventSurchargeRuleSchema } from "./extra/extra-surcharge-rule";
import { userSchema } from "./user";

export const extraSchema = z.object({
  id: z.number({
    required_error: "Extra ID is required",
  }),
  extra_name: z
    .string({
      required_error: "Extra name is required",
    })
    .nonempty({
      message: "Extra name is required",
    })
    .max(100, {
      message: "Extra name must be less than 100 characters",
    })
    .trim(),
  documentId: z.string({
    required_error: "Document ID is required",
  }),
  extra_status: z.string({ required_error: "Extra status is required" }),
  price_model: z.string({ required_error: "Price model is required" }),
  price: z
    .string({ required_error: "Price is required" })
    //   .number({ required_error: "Price is required" })
    .regex(/^(?!\.)(?!.*\.\.)(?!.*\.$)\d{1,10}(\.\d{1,10})?$/, {
      message: "Price can maximum of 10 number digits and '.' for decimal numbers",
    }),

  providers: z.array(
    userSchema.pick({
      id: true,
      documentId: true,
      username: true,
      email: true,
      phone: true,
      name: true,
    })
  ),
  extraSurchargeRules: z.array(extraEventSurchargeRuleSchema).optional(),
});

export type Extra = z.infer<typeof extraSchema>;

export const PRICE_MODEL = [
  { key: "flatprice", value: "Flat Price" },
  { key: "priceperhour", value: "Price Per Hour" },
] as const;

export const extraStatusSchema = z.enum(["activated", "deactivated"]);
export type ExtraStatus = z.infer<typeof extraStatusSchema>;

export const ExtraStatusMap = {
  ["activated"]: "Activated",
  ["deactivated"]: "Deactivated",
};

export const computeExtraStatus = (extra: Extra): ExtraStatus => {
  if (extra.extra_status === "activated") {
    return "activated";
  } else return "deactivated";
};

export const extraOptionSchema = extraSchema.pick({
  id: true,
  extra_name: true,
});

export type ExtraOption = z.infer<typeof extraOptionSchema>;
