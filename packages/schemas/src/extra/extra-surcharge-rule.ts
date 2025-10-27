import { z } from "zod";

import { commonCodeSchema } from "../common-code";
import { eventHolidaySchema } from "../event-holiday";

export const extraEventSurchargeRuleSchema = z.object({
  amount: z.number().optional(),
  surchargeModel: commonCodeSchema,
  event: eventHolidaySchema,
});

export type ExtraEventSurchargeRule = z.infer<typeof extraEventSurchargeRuleSchema>;
