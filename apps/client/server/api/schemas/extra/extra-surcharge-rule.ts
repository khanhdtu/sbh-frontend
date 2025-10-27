import {
  commonCodeOptionSchema,
  eventOptionSchema,
  extraEventSurchargeRuleSchema,
} from "@workspace/schemas/vessel/extra-surcharge-rule";
import { z } from "zod";

export const extraEventSurchargeRuleFormSchema = extraEventSurchargeRuleSchema
  .pick({
    event: true,
    surchargeModel: true,
    amount: true,
  })
  .extend({
    surchargeModel: commonCodeOptionSchema.optional().refine(
      (data) => {
        return data?.id && data?.value;
      },
      {
        message: "surchargeModel is required",
      }
    ),
    event: eventOptionSchema.optional().refine(
      (data) => {
        return data?.id && data?.name;
      },
      {
        message: "event is required",
      }
    ),
  })
  .refine(
    (data) => {
      if (data.surchargeModel?.value === "Percentage Surcharge") {
        return data.amount && data.amount <= 100;
      }
      return true;
    },
    {
      message: "Percentage amount must be less than or equal to 100",
      path: ["amount"],
    }
  );

export type ExtraEventSurchargeRuleForm = z.infer<typeof extraEventSurchargeRuleFormSchema>;
