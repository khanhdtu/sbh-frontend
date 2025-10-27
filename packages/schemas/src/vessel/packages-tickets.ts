import { z } from "zod";

import { eventHolidaySchema } from "../event-holiday";
import { extraSchema } from "../extra";
import { beverageSchema } from "../menu/beverage";
import { cateringMenuSchema } from "../menu/catering";
import { wharfSchema } from "./wharf";

const wharfSchemaWithoutExtraFields = wharfSchema.omit({
  price: true,
  Time: true,
  wharf: true,
  type: true,
});

export const packagesAndTicketsSchema = z.object({
  id: z.string(),
  type: z.enum(["PACKAGE", "TICKET"]).default("PACKAGE").optional(),
  uuid: z.string().optional(),
  isEvent: z.boolean(),
  isPublicHoliday: z.boolean(),
  eventAndHoliday: eventHolidaySchema,
  namePackages: z.string({ required_error: "Name Packages is required" }),
  startTime: z.number({ required_error: "Start time is required" }),
  allowAdditionalGuest: z.boolean().optional(),
  additionalGuestPrice: z.number().optional(),
  duration: z
    .number({ required_error: "Duration is required" })
    .max(999, { message: "Must be less than or equal to 3 digits" }),
  maximumNoOfGuest: z
    .number({ required_error: "Maximum no. of Guest allowed is required" })
    .int({ message: "Must be an integer" })
    .max(999, { message: "Must be less than or equal to 3 digits" }),
  price: z
    .number({ required_error: "Price is required" })
    .max(9999999999, { message: "Price must be at most 10 digits" }),
  pickupWharf: wharfSchemaWithoutExtraFields,
  dropoffWharf: wharfSchemaWithoutExtraFields,
  wharfs: z.array(
    z.object({
      id: z.string().optional(),
      wharf: wharfSchemaWithoutExtraFields,
      Time: z.number(),
      type: z.enum(["PICKUP", "DROPOFF"]).default("PICKUP").optional(),
    })
  ),
  remarks: z.string().optional(),
  services: z.array(
    z.object({
      serviceName: z.string(),
      description: z.string(),
      quantity: z.number(),
      extra: extraSchema,
    })
  ),
  caterings: z.array(
    z.object({
      cateringMenu: cateringMenuSchema,
      itemSelected: z.string(),
    })
  ),
  beverages: z.array(
    z.object({
      beverageMenu: beverageSchema,
      itemSelected: z.string(),
    })
  ),
  others: z
    .array(
      z.object({
        name: z.string(),
        quantity: z.number(),
      })
    )
    .optional(),
  additionalServices: z.array(
    z.object({
      extra: extraSchema,
      quantity: z.number(),
    })
  ),
});

export type PackagesAndTickets = z.infer<typeof packagesAndTicketsSchema>;
