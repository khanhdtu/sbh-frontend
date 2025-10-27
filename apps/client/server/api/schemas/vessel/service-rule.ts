import { commonCodeOptionSchema, serviceRuleSchema } from "@workspace/schemas/vessel/service-rule";
import { z } from "zod";

export const serviceRuleFormSchema = serviceRuleSchema
  .pick({
    event: true,
    minAge: true,
    maxAge: true,
    service: true,
    required: true,
    surchargeModel: true,
    amountInNumber: true,
    minHour: true,
    maxHour: true,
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
      if (data.event?.value === "Birthdays") {
        return data.minAge && data.maxAge && data.minAge < data.maxAge;
      }
      return true;
    },
    {
      message: "Min age must be less than max age",
      path: ["minAge"],
    }
  )
  .refine(
    (data) => {
      if (data.surchargeModel?.value === "Percentage Surcharge") {
        return data.amountInNumber && data.amountInNumber <= 100;
      }
      return true;
    },
    {
      message: "Percentage amount must be less than or equal to 100",
      path: ["amountInNumber"],
    }
  )
  .refine(
    (data) => {
      if (data.minHour || data.maxHour) {
        return data.minHour && data.maxHour && data.minHour < data.maxHour;
      }
      return true;
    },
    {
      message: "Min hour must be less than max hour",
      path: ["minHour"],
    }
  );

export type ServiceRuleForm = z.infer<typeof serviceRuleFormSchema>;
