import { z } from "zod";

import { commonCodeSchema } from "../common-code";

export const fabSurchargeRuleSchema = z.object({
  amount: z.number().optional(),
  service: commonCodeSchema,
  allowed: z.boolean().optional(),
  surchargeModel: commonCodeSchema,
  event: commonCodeSchema,
  minAge: z.number().optional(),
  maxAge: z.number().optional(),
});

export type FabSurchargeRule = z.infer<typeof fabSurchargeRuleSchema>;
