import { z } from "zod";

import { commonCodeSchema } from "../common-code";
import { eventHolidaySchema } from "../event-holiday";

export const additionalFeesSurchargeRuleSchema = z.object({
  amount: z.number().optional(),
  service: commonCodeSchema,
  allowed: z.boolean().optional(),
  surchargeModel: commonCodeSchema,
  event: eventHolidaySchema,
  minAge: z.number().optional(),
  maxAge: z.number().optional(),
});

export type AdditionalFeesSurchargeRule = z.infer<typeof additionalFeesSurchargeRuleSchema>;
