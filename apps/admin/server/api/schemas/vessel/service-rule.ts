import {
  commonCodeOptionSchema,
  eventOptionSchema,
  serviceRuleSchema,
  staffOptionSchema,
} from "@workspace/schemas/vessel/service-rule";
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
    minGuest: true,
    maxGuest: true,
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
    service: staffOptionSchema.optional().refine(
      (data) => {
        return data?.id && data?.name;
      },
      {
        message: "service is required",
      }
    ),
    event: eventAndHolidayFormSchema.optional(),
  })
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
      if (data.minGuest || data.maxGuest) {
        return data.minGuest && data.maxGuest && data.minGuest < data.maxGuest;
      }
      return true;
    },
    {
      message: "Min guest must be less than max guest",
      path: ["minGuest"],
    }
  );

export type ServiceRuleForm = z.infer<typeof serviceRuleFormSchema>;
