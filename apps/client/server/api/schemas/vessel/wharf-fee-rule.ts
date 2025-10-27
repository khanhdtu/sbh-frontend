import { WharfFeeRuleSchema } from "@workspace/schemas/vessel/wharf-fee-rule";
import { z } from "zod";

export const wharfFeeRuleFormSchema = WharfFeeRuleSchema.pick({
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

  .refine((data) => data.maxCharter > data.minCharter, {
    message: "Max must be greater or equal",
    path: ["minCharter"],
  })
  .refine((data) => data.maxGuest > data.minGuest, {
    message: "Max must be greater or equal",
    path: ["minGuest"],
  });

export type WharfFeeRuleForm = z.infer<typeof wharfFeeRuleFormSchema>;
