import { extraSchema } from "@workspace/schemas/extra";
import { paginationSchema, sortSchema } from "@workspace/schemas/pagination";
import { z } from "zod";

import { extraEventSurchargeRuleFormSchema } from "./extra/extra-surcharge-rule";

export const queryExtraSchema = z.object({
  pagination: paginationSchema.optional(),
  sort: sortSchema.optional(),
  filters: z.object({
    search: z.string().optional(),
    status: z.string().optional(),
  }),
  populate: z.array(z.string()).optional(),
});

export const getExtraByIdSchema = extraSchema.pick({ documentId: true });

export type GetExtraById = z.infer<typeof getExtraByIdSchema>;
export type QueryExtra = z.infer<typeof queryExtraSchema>;

export const createExtraSchema = extraSchema
  .pick({
    extra_name: true,
    price_model: true,
    price: true,
    extraSurchargeRules: true,
  })
  .extend({
    providers: z
      .array(
        z.object({
          id: z.string().optional(),
          username: z.string().optional(),
          email: z.string().optional(),
          phone: z.string().optional(),
        })
      )
      .optional(),
    extraSurchargeRules: z.array(extraEventSurchargeRuleFormSchema).optional(),
  })
  .refine((data) => /^(?=.*[a-zA-Z])[a-zA-Z' -]+$/.test(data.extra_name), {
    message: "Extra name is required and must contain at least one letter",
    path: ["extra_name"],
  });

export type CreateExtra = z.infer<typeof createExtraSchema>;

export const updateExtraSchema = extraSchema
  .pick({
    documentId: true,
    extra_name: true,
    price_model: true,
    price: true,
    extraSurchargeRules: true,
  })
  .extend({
    providers: z
      .array(
        z.object({
          id: z.string().optional(),
          username: z.string().optional(),
          email: z.string().optional(),
          phone: z.string().optional(),
        })
      )
      .optional(),
    extraSurchargeRules: z.array(extraEventSurchargeRuleFormSchema).optional(),
  })
  .refine((data) => /^(?=.*[a-zA-Z])[a-zA-Z' -]+$/.test(data.extra_name), {
    message: "Extra name is required and must contain at least one letter",
    path: ["extra_name"],
  });

export const updateExtraStatusSchema = extraSchema.pick({
  documentId: true,
  extra_name: true,
  price_model: true,
  price: true,
  extra_status: true,
});

export type UpdateExtra = z.infer<typeof updateExtraSchema>;

export const deleteExtraSchema = extraSchema.pick({ documentId: true });

export type DeleteExtra = z.infer<typeof deleteExtraSchema>;
