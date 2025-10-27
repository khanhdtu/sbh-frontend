import { commonCodeOptionSchema, eventOptionSchema } from "@workspace/schemas/common-code";
import { additionalFeesSurchargeRuleSchema } from "@workspace/schemas/vessel/additional-fees-surcharge-rule";
import { z } from "zod";

export const additionalFeesSurchargeRuleFormSchema = additionalFeesSurchargeRuleSchema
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
    service: commonCodeOptionSchema.optional().refine(
      (data) => {
        return data?.id && data?.value;
      },
      {
        message: "service is required",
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
  )
  .refine(
    (data) => {
      if (data.event?.name === "Birthday") {
        return data.minAge && data.maxAge && data.minAge < data.maxAge;
      }
      return true;
    },
    {
      message: "Min age must be less than max age",
      path: ["minAge"],
    }
  );

export type AdditionalFeesSurchargeRuleForm = z.infer<typeof additionalFeesSurchargeRuleFormSchema>;
