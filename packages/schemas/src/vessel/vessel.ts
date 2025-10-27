import { z } from "zod";

import { userSchema } from "../user";
import { additionalFeeSchema } from "./additional-fee";
import { additionalFeesSurchargeRuleSchema } from "./additional-fees-surcharge-rule";
import { additionalServiceSchema } from "./additional-service";
import { extraSurchargeRuleSchema } from "./extra-surcharge-rule";
import { fabSurchargeRuleSchema } from "./fab-surcharge-rule";
import { foodAndBeverageSchema } from "./food-and-beverage";
import { HourlyRateRuleSchema } from "./hourly-rate-rule";
import { MinimumSubTotalsSchema } from "./minimum-subtotal";
import { packagesAndTicketsSchema } from "./packages-tickets";
import { serviceRuleSchema } from "./service-rule";
import { staffRateRuleSchema } from "./staff-rate-rule";
import { wharfSchema } from "./wharf";
import { WharfFeeRuleSchema } from "./wharf-fee-rule";

export const vesselStatusSchema = z.enum(["DRAFT", "ACTIVATED", "DEACTIVATED"]);
export type VesselStatus = z.infer<typeof vesselStatusSchema>;

export const vesselSchema = z.object({
  id: z.string({
    required_error: "Vessel ID is required",
  }),
  minimumSpendCatering: z.number().optional(),
  vesselName: z
    .string({
      required_error: "Vessel name is required",
    })
    .nonempty({
      message: "Vessel name is required",
    })
    .max(100, {
      message: "Vessel name must be less than 100 characters",
    })
    .trim()
    .refine((val) => val.trim().length > 0, {
      message: "Vessel name is required and must contain at least one letter",
    }),
  documentId: z.string({
    required_error: "Document ID is required",
  }),
  vesselStatus: vesselStatusSchema.default("DRAFT"),
  allowTicketedCharter: z.boolean({}),
  type: z.enum(["LUXURY", "BUDGET"], { required_error: "Type is required" }),
  turnaroundTime: z.number({ required_error: "Turnaround time is required" }),
  // selectableWharves: z.string({ required_error: "Selectable wharves is required" }),
  googleCalendarURL: z
    .string()
    .max(255, {
      message: "Google Calendar URL must be less than 255 characters",
    })
    .refine(
      (val) =>
        val === undefined ||
        val === "" ||
        /^https:\/\/calendar\.google\.com\/calendar\/.+$/.test(val),
      {
        message: "Invalid Google Calendar URL",
      }
    )
    .optional(),
  hourlyRateRules: z.array(HourlyRateRuleSchema).optional(),
  wharfFeeRules: z.array(WharfFeeRuleSchema).optional(),
  vesselManager: userSchema.pick({
    id: true,
    name: true,
    email: true,
    phone: true,
  }),
  staffRateRules: z.array(staffRateRuleSchema).optional(),
  additionalFees: z.array(additionalFeeSchema).optional(),
  foodAndBeverages: foodAndBeverageSchema.optional(),
  additionalServices: z.array(additionalServiceSchema).optional(),
  // vesselAdditionalServices: z.array(additionalServiceSchema).optional(),
  serviceRules: z.array(serviceRuleSchema).optional(),
  fabSurchargeRules: z.array(fabSurchargeRuleSchema).optional(),
  extraSurchargeRules: z.array(extraSurchargeRuleSchema).optional(),
  additionalFeesSurchargeRules: z.array(additionalFeesSurchargeRuleSchema).optional(),
  packagesAndTickets: z.array(packagesAndTicketsSchema).optional(),
  wharf: z.array(wharfSchema).optional(),
  minimumSubTotals: z.array(MinimumSubTotalsSchema).optional(),
  updatedAt: z.date(),
  genderSurcharge: z.number().nullable().optional(),
  maleRatio: z.number().nullable().optional(),
  femaleRatio: z.number().nullable().optional(),
  allowGenderSurcharge: z.boolean().optional(),
  bucksPartiesAllowed: z.boolean().optional(),
  hensPartiesAllowed: z.boolean().optional(),
});

export type Vessel = z.infer<typeof vesselSchema>;

export const VesselStatusMap = {
  ["DRAFT"]: "Draft",
  ["ACTIVATED"]: "Activated",
  ["DEACTIVATED"]: "Deactivated",
};

export const VESSEL_TYPE = [
  { key: "LUXURY", value: "Luxury" },
  { key: "BUDGET", value: "Budget" },
] as const;

export const vesselOptionSchema = vesselSchema.pick({
  id: true,
  vesselName: true,
});

export type VesselOption = z.infer<typeof vesselOptionSchema>;

export const getVesselAndVesselPostSchema = vesselSchema
  .pick({
    id: true,
    vesselName: true,
  })
  .extend({
    vesselPosts: z.any().optional(),
  });
export type GetVesselAndVesselPost = z.infer<typeof getVesselAndVesselPostSchema>;

export const vesselAndVesselPostSchema = vesselSchema
  .pick({
    id: true,
    documentId: true,
    vesselName: true,
    vesselStatus: true,
    updatedAt: true,
    packagesAndTickets: true,
  })
  .extend({
    vesselPosts: z.any().optional(),
  });
export type VesselAndVesselPost = z.infer<typeof vesselAndVesselPostSchema>;
