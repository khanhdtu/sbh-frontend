import { z } from "zod";

import { commonCodeSchema } from "../common-code";
import { eventHolidaySchema } from "../event-holiday";
import { staffSchema } from "../staff";

export const serviceRuleSchema = z.object({
  minGuest: z.number().optional().nullable(),
  maxGuest: z.number().optional().nullable(),
  amountInNumber: z.number().optional(),
  minHour: z.number().optional().nullable(),
  maxHour: z.number().optional().nullable(),
  service: staffSchema,
  required: z.boolean().optional(),
  surchargeModel: commonCodeSchema,
  event: eventHolidaySchema,
  minAge: z.number().optional(),
  maxAge: z.number().optional(),
});

export type ServiceRule = z.infer<typeof serviceRuleSchema>;
