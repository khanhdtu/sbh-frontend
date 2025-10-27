import {
  paginationSchema,
  sortSchema,
  vesselPostSchema,
  vesselSchema,
} from "@workspace/schemas/pagination";
import { z } from "zod";

import { additionalFeeFormSchema } from "./additional-fee";
import { additionalFeesSurchargeRuleFormSchema } from "./additional-fees-surcharge-rule";
import { additionalServiceFormSchema } from "./additional-service";
import { extraSurchargeRuleFormSchema } from "./extra-surcharge-rule";
import { fabSurchargeRuleFormSchema } from "./fab-surcharge-rule";
import { foodAndBeverageFormSchema } from "./food-and-beverage";
import { hourlyRateRuleFormItemSchema } from "./hourly-rate-rule";
import { minimumSubTotalsFormItemSchema } from "./minimum-subtotal";
import { packagesAndTicketsFormSchema } from "./packages-tickets";
import { serviceRuleFormSchema } from "./service-rule";
import { staffRateRuleFormSchema } from "./staff-rate-rule";
import { wharfFormSchema } from "./wharf";
import { wharfFeeRuleFormSchema } from "./wharf-fee-rule";

export const queryVesselSchema = z.object({
  pagination: paginationSchema,
  sort: sortSchema.optional(),
  filters: z.object({
    search: z.string().optional(),
    status: z.string().optional(),
  }),
});

export const getVesselByIdSchema = vesselSchema.pick({ documentId: true });

export type GetVesselById = z.infer<typeof getVesselByIdSchema>;
export type QueryVessel = z.infer<typeof queryVesselSchema>;

export const vesselFormSchema = vesselSchema
  .pick({
    vesselName: true,
    allowTicketedCharter: true,
    type: true,
    turnaroundTime: true,
    googleCalendarURL: true,
    vesselManager: true,
    vesselStatus: true,
    minimumSpendCatering: true,
    genderSurcharge: true,
    maleRatio: true,
    femaleRatio: true,
    allowGenderSurcharge: true,
  })
  .extend({
    staffRateRules: z.array(staffRateRuleFormSchema).optional(),
    additionalFees: z.array(additionalFeeFormSchema).optional(),
    hourlyRateRules: z.array(hourlyRateRuleFormItemSchema).optional(),
    wharfFeeRules: z.array(wharfFeeRuleFormSchema).optional(),
    additionalServices: z.array(additionalServiceFormSchema).optional(),
    foodAndBeverages: foodAndBeverageFormSchema.optional().nullable(),
    serviceRules: z.array(serviceRuleFormSchema).optional(),
    fabSurchargeRules: z.array(fabSurchargeRuleFormSchema).optional(),
    extraSurchargeRules: z.array(extraSurchargeRuleFormSchema).optional(),
    additionalFeesSurchargeRules: z.array(additionalFeesSurchargeRuleFormSchema).optional(),
    packagesAndTickets: z.array(packagesAndTicketsFormSchema).optional(),
    vesselManager: z
      .object({
        id: z.number({ message: "Vessel manager is required" }),
        name: z.string().optional(),
        email: z.string().optional(),
        phone: z.string().optional(),
      })
      .optional()
      .refine(
        (data) => {
          return data?.id;
        },
        {
          message: "Vessel manager is required",
        }
      ),
    wharf: z.array(wharfFormSchema).optional(),
    minimumSubTotals: z.array(minimumSubTotalsFormItemSchema).optional(),
  });

export type VesselForm = z.infer<typeof vesselFormSchema>;

export const createVesselSchema = vesselFormSchema;

export type CreateVessel = z.infer<typeof createVesselSchema>;

export const updateVesselSchema = vesselFormSchema.merge(
  vesselSchema.pick({ documentId: true }).partial()
);

export type UpdateVessel = z.infer<typeof updateVesselSchema>;

export const deleteVesselSchema = vesselSchema.pick({ documentId: true });

export type DeleteVessel = z.infer<typeof deleteVesselSchema>;

export const getVesselAndVesselPostSchema = vesselSchema.extend({
  vesselPosts: vesselPostSchema.optional(),
});
export type GetVesselAndVesselPost = z.infer<typeof getVesselAndVesselPostSchema>;
