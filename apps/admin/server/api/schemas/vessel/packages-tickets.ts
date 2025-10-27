import { beverageSchema } from "@workspace/schemas/beverage";
import { cateringMenuSchema } from "@workspace/schemas/catering";
import { extraSchema } from "@workspace/schemas/extra";
import { packagesAndTicketsSchema } from "@workspace/schemas/pagination";
import { commonCodeSchema, eventOptionSchema } from "@workspace/schemas/vessel/common-code";
import { z } from "zod";

export type PackagesAndTickets = z.infer<typeof packagesAndTicketsSchema>;

/**
 * =====================
 * Additional Service
 * =====================
 */
export const additionalServiceFormSchema = z.object({
  extra: extraSchema.pick({ id: true, extra_name: true }),
  quantity: z.number().default(1),
});

export const additionalServicesFormSchema = z.array(additionalServiceFormSchema).default([]);
export type AdditionalServiceForm = z.infer<typeof additionalServiceFormSchema>;

/**
 * =====================
 * Service
 * =====================
 */
export const ServiceFormSchema = z.object({
  extra: extraSchema.pick({ id: true, extra_name: true }),
  quantity: z.number().default(1),
  description: z.string().default(""),
  serviceName: z.string().default(""),
});

export const ServicesFormSchema = z.array(ServiceFormSchema).default([]);
export type ServiceForm = z.infer<typeof ServiceFormSchema>;

/**
 * =====================
 * Beverage
 * =====================
 */
export const beverageFormSchema = z.object({
  beverageMenu: beverageSchema.pick({ id: true, menuName: true, menuItems: true }),
  itemSelected: z.string(),
});

export const beveragesFormSchema = z.array(beverageFormSchema).default([]);
export type BeverageForm = z.infer<typeof beverageFormSchema>;

/**
 * =====================
 * Catering
 * =====================
 */
export const cateringFormSchema = z.object({
  cateringMenu: cateringMenuSchema.pick({ id: true, menuName: true }),
  itemSelected: z.string(),
});

export const cateringsFormSchema = z.array(cateringFormSchema).default([]);
export type CateringForm = z.infer<typeof cateringFormSchema>;

/**
 * =====================
 * Event and Holiday
 * =====================
 */
export const eventAndHolidayFormSchema = eventOptionSchema
  .pick({
    id: true,
    name: true,
  })
  .refine((data) => data.name?.trim().length, {
    path: ["name"],
    message: "Public Holiday is required",
  });

export type EventAndHolidayForm = z.infer<typeof eventAndHolidayFormSchema>;

/**
 * =====================
 * Packages and Tickets Form
 * =====================
 */
export const packagesAndTicketsFormSchema = packagesAndTicketsSchema
  .pick({
    type: true,
    uuid: true,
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
    allowAdditionalGuest: true,
    additionalGuestPrice: true,
  })
  .extend({
    wharfs: packagesAndTicketsSchema.shape.wharfs.default([]),
    additionalServices: additionalServicesFormSchema,
    services: ServicesFormSchema,
    beverages: beveragesFormSchema,
    caterings: cateringsFormSchema,
    eventAndHoliday: eventAndHolidayFormSchema.default({ id: 0, name: "" }),
  });

export type CreatePackagesAndTicketsForm = z.infer<typeof packagesAndTicketsFormSchema>;

/**
 * =====================
 * Additional Pickup / Dropoff Wharf
 * =====================
 */
export const singleWharfSchema = z.object({
  wharf: z.object({
    id: z.string().optional(),
    documentId: z.string().optional(),
    lat: z.string().optional(),
    lon: z.string().optional(),
    display_name: z.string().min(1, "Wharf is required"),
  }),
  Time: z.number(),
  type: z.enum(["PICKUP", "DROPOFF"]).default("PICKUP").optional(),
});

export type AdditionalWharfForm = z.infer<typeof singleWharfSchema>;
