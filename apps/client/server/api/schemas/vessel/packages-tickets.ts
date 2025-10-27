import { beverageSchema } from "@workspace/schemas/beverage";
import { cateringMenuSchema } from "@workspace/schemas/catering";
import { eventSchema } from "@workspace/schemas/event";
import { extraSchema } from "@workspace/schemas/extra";
import { packagesAndTicketsSchema } from "@workspace/schemas/pagination";
import { commonCodeSchema } from "@workspace/schemas/vessel/common-code";
import { z } from "zod";

export type PackagesAndTickets = z.infer<typeof packagesAndTicketsSchema>;

// Additional Service
export const additionalServiceFormSchema = z.object({
  extra: extraSchema.pick({ id: true, extra_name: true }),
  quantity: z.number(),
});

export const additionalServicesFormSchema = z.array(additionalServiceFormSchema);
export type AdditionalServiceForm = z.infer<typeof additionalServiceFormSchema>;

// Beverage
export const beverageFormSchema = z.object({
  beverageMenu: beverageSchema.pick({ id: true, menuName: true }),
  quantity: z.number(),
});

export const beveragesFormSchema = z.array(beverageFormSchema);
export type BeverageForm = z.infer<typeof beverageFormSchema>;

// catering
export const cateringFormSchema = z.object({
  cateringMenu: cateringMenuSchema.pick({ id: true, menuName: true }),
  itemSelected: z.string(),
});

export const cateringsFormSchema = z.array(cateringFormSchema);
export type CateringForm = z.infer<typeof cateringFormSchema>;

// eventAndHoliday
export const eventAndHolidayFormSchema = commonCodeSchema
  .pick({
    id: true,
    value: true,
  })
  .refine((data) => data.value?.trim().length, {
    path: ["value"],
    message: "Public Holiday is required",
  });
export type EventAndHolidayForm = z.infer<typeof eventAndHolidayFormSchema>;

//

export const packagesAndTicketsFormSchema = packagesAndTicketsSchema
  .pick({
    type: true,
    namePackages: true,
    isEvent: true,
    isPublicHoliday: true,
    eventAndHoliday: true,
    startTime: true,
    duration: true,
    maximumNoOfGuest: true,
    price: true,
    pickupWharf: true,
    dropoffWharf: true,
    remarks: true,
    wharfs: true,
    services: true,
    caterings: true,
    beverages: true,
    others: true,
    additionalServices: true,
  })
  .extend({
    wharfs: packagesAndTicketsSchema.shape.wharfs.default([]),
    additionalServices: additionalServicesFormSchema.default([]),
    beverages: beveragesFormSchema.default([]),
    caterings: cateringsFormSchema.default([]),
    eventAndHoliday: eventAndHolidayFormSchema.default({ id: 0, value: "" }),
  });

export type CreatePackagesAndTicketsForm = z.infer<typeof packagesAndTicketsFormSchema>;

// Additional Pickup Wharf Or Additional Pickup Wharf 2
export const singleWharfSchema = z.object({
  wharf: z.string().min(1, { message: "Please select a wharf" }),
  Time: z.number(),
  type: z.enum(["PICKUP", "DROPOFF"]).default("PICKUP").optional(),
});

export type AdditionalWharfForm = z.infer<typeof singleWharfSchema>;
