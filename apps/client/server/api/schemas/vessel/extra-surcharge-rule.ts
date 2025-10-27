import {
  commonCodeOptionSchema,
  extraOptionSchema,
  extraSurchargeRuleSchema,
} from "@workspace/schemas/vessel/extra-surcharge-rule";
import { z } from "zod";

export const extraSurchargeRuleFormSchema = extraSurchargeRuleSchema
  .pick({
    event: true,
    service: true,
    allowed: true,
    surchargeModel: true,
    amount: true,
    minAge: true,
    maxAge: true,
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
    service: extraOptionSchema.optional().refine(
      (data) => {
        return data?.id && data?.extra_name;
      },
      {
        message: "service is required",
      }
    ),
    event: commonCodeOptionSchema.optional().refine(
      (data) => {
        return data?.id && data?.value;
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
  )
  .refine(
    (data) => {
      if (data.event?.value === "Birthdays") {
        return data.minAge && data.maxAge && data.minAge < data.maxAge;
      }
      return true;
    },
    {
      message: "Min age must be less than max age",
      path: ["minAge"],
    }
  );

export type ExtraSurchargeRuleForm = z.infer<typeof extraSurchargeRuleFormSchema>;
