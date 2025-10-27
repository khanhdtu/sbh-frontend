import { z } from "zod";

import { commonCodeSchema } from "../common-code";
import { extraSchema } from "../extra";

export const extraSurchargeRuleSchema = z.object({
  amount: z.number().optional(),
  service: extraSchema,
  allowed: z.boolean().optional(),
  surchargeModel: commonCodeSchema,
  event: commonCodeSchema,
  minAge: z.number().optional(),
  maxAge: z.number().optional(),
});

export type ExtraSurchargeRule = z.infer<typeof extraSurchargeRuleSchema>;
