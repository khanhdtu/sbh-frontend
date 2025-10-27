import { HourlyRateRuleSchema } from "@workspace/schemas/vessel/hourly-rate-rule";
import { z } from "zod";

export const hourlyRateRuleFormItemSchema = HourlyRateRuleSchema.pick({
  days: true,
  months: true,
  maxGuest: true,
  minGuest: true,
  maxCharter: true,
  minCharter: true,
  pricePerHour: true,
  evening: true,
  id: true,
})
  .refine((data) => data.maxCharter >= data.minCharter, {
    message: "Max must be greater or equal",
    path: ["minCharter"],
  })
  .refine((data) => data.maxGuest >= data.minGuest, {
    message: "Max must be greater or equal",
    path: ["minGuest"],
  });

export type HourlyRateRuleFormItem = z.infer<typeof hourlyRateRuleFormItemSchema>;
