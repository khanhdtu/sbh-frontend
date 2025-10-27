import { z } from "zod";

export const createBookingSchema = z.object({
  preferredVesselId: z.string(),
  package: z.string(),
  charterDate: z.string(),
  charterTypeId: z.string(),
  guestAmount: z.number().min(20).max(99),
  charterDuration: z.number().min(4).max(6),
  charterTime: z.string(),
  preferredPickupWharfId: z.string(),
  preferredDropOffWharfId: z.string(),
  additionalPickups: z
    .object({
      additionalPickupWharfId: z.string(),
      additionalDropOffTime: z.string(),
    })
    .array(),
  additionalDropoffs: z
    .object({
      additionalPickupWharfId: z.string(),
      additionalDropOffTime: z.string(),
    })
    .array(),
  occasion: z.string(),
  paymentAwaitDuration: z.string(),
  remarks: z.string(),
});

export const defaultCreateBookingSchema: CreateBookingSchema = {
  preferredVesselId: "",
  package: "",
  charterDate: "",
  charterTypeId: "",
  guestAmount: 20,
  charterDuration: 4,
  charterTime: "",
  preferredPickupWharfId: "",
  preferredDropOffWharfId: "",
  additionalPickups: [],
  additionalDropoffs: [],
  occasion: "",
  paymentAwaitDuration: "",
  remarks: "",
};

export type CreateBookingSchema = z.TypeOf<typeof createBookingSchema>;

export const step2FormSchema = z.object({
  caterings: z
    .object({
      name: z.string(),
      quantity: z.number(),
    })
    .array(),
  beverages: z
    .object({
      name: z.string(),
      quantity: z.number(),
    })
    .array(),
  others: z
    .object({
      name: z.string(),
      quantity: z.number(),
    })
    .array(),
});

export type CreateBookingStep2Schema = z.TypeOf<typeof step2FormSchema>;

export const defaultCreateBookingStep2Schema: CreateBookingStep2Schema = {
  beverages: [],
  caterings: [],
  others: [],
};
