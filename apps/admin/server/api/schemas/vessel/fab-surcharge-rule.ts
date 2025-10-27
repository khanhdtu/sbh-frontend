import {
  commonCodeOptionSchema,
  eventOptionSchema,
  fabSurchargeRuleSchema,
} from "@workspace/schemas/vessel/fab-surcharge-rule";
import { z } from "zod";

export const eventAndHolidayFormSchema = eventOptionSchema
  .pick({
    id: true,
    name: true,
  })
  .refine((data) => data.name?.trim().length, {
    path: ["name"],
    message: "Event is required",
  });
export const fabSurchargeRuleFormSchema = fabSurchargeRuleSchema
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
    event: eventAndHolidayFormSchema.optional(),
    service: commonCodeOptionSchema.optional().refine(
      (data) => {
        return data?.id && data?.value;
      },
      {
        message: "service is required",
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

export type FabSurchargeRuleForm = z.infer<typeof fabSurchargeRuleFormSchema>;
